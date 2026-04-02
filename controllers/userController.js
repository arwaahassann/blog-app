const User = require('../models/User');
const AppError = require('../utils/AppError');

// GET /users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find();
    res.status(200).json({
      status: 'success',
      results: users.length,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

// GET /users/:id
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found.', 404));

    res.status(200).json({ status: 'success', data: { user } });
  } catch (error) {
    next(error);
  }
};

// PATCH /users/:id
exports.updateUser = async (req, res, next) => {
  try {
    const { password, ...updateData } = req.body;

    // Only super-admin can change roles
    if (updateData.role && req.user.role !== 'super-admin') {
      return next(new AppError('Only super-admin can change user roles.', 403));
    }

    // Users can only update themselves unless super-admin
    if (req.user.role !== 'super-admin' && req.user._id.toString() !== req.params.id) {
      return next(new AppError('You can only update your own account.', 403));
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!user) return next(new AppError('User not found.', 404));

    res.status(200).json({ status: 'success', data: { user } });
  } catch (error) {
    next(error);
  }
};

// DELETE /users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    // Users can only delete themselves unless super-admin
    if (req.user.role !== 'super-admin' && req.user._id.toString() !== req.params.id) {
      return next(new AppError('You can only delete your own account.', 403));
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return next(new AppError('User not found.', 404));

    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};
