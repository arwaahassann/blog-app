const Group = require('../models/Group');
const User = require('../models/User');
const AppError = require('../utils/AppError');

// Helper: check if requester is admin of the group (or super-admin)
const requireGroupAdmin = (group, userId, userRole) => {
  if (userRole === 'super-admin') return true;
  return group.admins.some((a) => a.toString() === userId.toString());
};

// GET /groups
exports.getAllGroups = async (req, res, next) => {
  try {
    const groups = await Group.find()
      .populate('admins', 'username email')
      .populate('members', 'username email')
      .populate('allowedPosters', 'username email');

    res.status(200).json({ status: 'success', results: groups.length, data: { groups } });
  } catch (error) {
    next(error);
  }
};

// GET /groups/:id
exports.getGroup = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('admins', 'username email')
      .populate('members', 'username email')
      .populate('allowedPosters', 'username email');

    if (!group) return next(new AppError('Group not found.', 404));

    res.status(200).json({ status: 'success', data: { group } });
  } catch (error) {
    next(error);
  }
};

// POST /groups — admin or super-admin only
exports.createGroup = async (req, res, next) => {
  try {
    const { name, admins, members } = req.body;

    // Validate all admin IDs exist
    const adminDocs = await User.find({ _id: { $in: admins } });
    if (adminDocs.length !== admins.length) {
      return next(new AppError('One or more admin user IDs are invalid.', 400));
    }

    const group = await Group.create({
      name,
      admins,
      members: members || [],
      allowedPosters: [],
    });

    await group.populate('admins', 'username email');

    res.status(201).json({ status: 'success', data: { group } });
  } catch (error) {
    next(error);
  }
};

// POST /groups/:id/members — add member (group admin only)
exports.addMember = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found.', 404));

    if (!requireGroupAdmin(group, req.user._id, req.user.role)) {
      return next(new AppError('Only group admins can add members.', 403));
    }

    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return next(new AppError('User not found.', 404));

    if (group.members.includes(userId)) {
      return next(new AppError('User is already a member of this group.', 400));
    }

    group.members.push(userId);
    await group.save();

    res.status(200).json({ status: 'success', message: 'Member added.', data: { group } });
  } catch (error) {
    next(error);
  }
};

// DELETE /groups/:id/members/:userId — remove member (group admin only)
exports.removeMember = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found.', 404));

    if (!requireGroupAdmin(group, req.user._id, req.user.role)) {
      return next(new AppError('Only group admins can remove members.', 403));
    }

    group.members = group.members.filter((m) => m.toString() !== req.params.userId);
    group.allowedPosters = group.allowedPosters.filter((p) => p.toString() !== req.params.userId);
    await group.save();

    res.status(200).json({ status: 'success', message: 'Member removed.', data: { group } });
  } catch (error) {
    next(error);
  }
};

// POST /groups/:id/permissions — grant post permission (group admin only)
exports.grantPostPermission = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found.', 404));

    if (!requireGroupAdmin(group, req.user._id, req.user.role)) {
      return next(new AppError('Only group admins can manage permissions.', 403));
    }

    const { userId } = req.body;

    const isMember = group.members.some((m) => m.toString() === userId);
    if (!isMember) return next(new AppError('User must be a member of the group first.', 400));

    if (group.allowedPosters.includes(userId)) {
      return next(new AppError('User already has post permission.', 400));
    }

    group.allowedPosters.push(userId);
    await group.save();

    res.status(200).json({ status: 'success', message: 'Post permission granted.', data: { group } });
  } catch (error) {
    next(error);
  }
};

// DELETE /groups/:id/permissions/:userId — revoke post permission (group admin only)
exports.revokePostPermission = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found.', 404));

    if (!requireGroupAdmin(group, req.user._id, req.user.role)) {
      return next(new AppError('Only group admins can manage permissions.', 403));
    }

    group.allowedPosters = group.allowedPosters.filter((p) => p.toString() !== req.params.userId);
    await group.save();

    res.status(200).json({ status: 'success', message: 'Post permission revoked.', data: { group } });
  } catch (error) {
    next(error);
  }
};

// DELETE /groups/:id — super-admin only
exports.deleteGroup = async (req, res, next) => {
  try {
    const group = await Group.findByIdAndDelete(req.params.id);
    if (!group) return next(new AppError('Group not found.', 404));

    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};
