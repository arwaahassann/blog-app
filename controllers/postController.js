const Post = require('../models/Post');
const Group = require('../models/Group');
const AppError = require('../utils/AppError');

// GET /posts — returns global posts + group posts user has access to, sorted by createdAt
exports.getAllPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Find groups the user is a member or admin of
    const userGroups = await Group.find({
      $or: [{ members: req.user._id }, { admins: req.user._id }],
    }).select('_id');

    const groupIds = userGroups.map((g) => g._id);

    // Build search filter
    const filter = {
      $or: [
        { group: null },                   // Global posts
        { group: { $in: groupIds } },      // User's group posts
      ],
    };

    // Search by title/content
    if (req.query.search) {
      filter.$and = [
        {
          $or: [
            { title: { $regex: req.query.search, $options: 'i' } },
            { content: { $regex: req.query.search, $options: 'i' } },
          ],
        },
      ];
    }

    const total = await Post.countDocuments(filter);
    const posts = await Post.find(filter)
      .populate('author', 'username email')
      .populate('group', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      status: 'success',
      results: posts.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: { posts },
    });
  } catch (error) {
    next(error);
  }
};

// GET /posts/:id
exports.getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username email')
      .populate('group', 'name admins members');

    if (!post) return next(new AppError('Post not found.', 404));

    // If group post, check user has access
    if (post.group) {
      const group = post.group;
      const isAdmin = group.admins.some((a) => a.toString() === req.user._id.toString());
      const isMember = group.members.some((m) => m.toString() === req.user._id.toString());
      if (!isAdmin && !isMember && req.user.role !== 'super-admin') {
        return next(new AppError('You do not have access to this group post.', 403));
      }
    }

    res.status(200).json({ status: 'success', data: { post } });
  } catch (error) {
    next(error);
  }
};

// GET /posts/user/:userId
exports.getUserPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.params.userId })
      .populate('author', 'username email')
      .populate('group', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: posts.length,
      data: { posts },
    });
  } catch (error) {
    next(error);
  }
};

// POST /posts
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, group } = req.body;

    // If posting to a group, check permissions
    if (group) {
      const groupDoc = await Group.findById(group);
      if (!groupDoc) return next(new AppError('Group not found.', 404));

      const isAdmin = groupDoc.admins.some((a) => a.toString() === req.user._id.toString());
      const isAllowed = groupDoc.allowedPosters.some((p) => p.toString() === req.user._id.toString());

      if (!isAdmin && !isAllowed && req.user.role !== 'super-admin') {
        return next(new AppError('You do not have permission to post in this group.', 403));
      }
    }

    const post = await Post.create({
      title,
      content,
      images: req.imageUrls,
      author: req.user._id,
      group: group || null,
    });

    await post.populate('author', 'username email');

    res.status(201).json({ status: 'success', data: { post } });
  } catch (error) {
    next(error);
  }
};

// PATCH /posts/:id
exports.updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return next(new AppError('Post not found.', 404));

    // Only post owner or super-admin can update
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'super-admin') {
      return next(new AppError('You can only update your own posts.', 403));
    }

    const { title, content } = req.body;
    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (req.imageUrls) updateData.images = req.imageUrls;

    const updatedPost = await Post.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate('author', 'username email');

    res.status(200).json({ status: 'success', data: { post: updatedPost } });
  } catch (error) {
    next(error);
  }
};

// DELETE /posts/:id
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return next(new AppError('Post not found.', 404));

    // Only post owner or super-admin can delete
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'super-admin') {
      return next(new AppError('You can only delete your own posts.', 403));
    }

    await post.deleteOne();
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// POST /posts/:id/like — Bonus
exports.likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return next(new AppError('Post not found.', 404));

    res.status(200).json({ status: 'success', message: 'Post liked.' });
  } catch (error) {
    next(error);
  }
};
