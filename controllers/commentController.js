const Comment = require('../models/Comment');
const Post = require('../models/Post');
const AppError = require('../utils/AppError');

// GET /posts/:postId/comments
exports.getComments = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return next(new AppError('Post not found.', 404));

    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'username email')
      .sort({ createdAt: -1 });

    res.status(200).json({ status: 'success', results: comments.length, data: { comments } });
  } catch (error) {
    next(error);
  }
};

// POST /posts/:postId/comments
exports.createComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return next(new AppError('Post not found.', 404));

    const comment = await Comment.create({
      content: req.body.content,
      author: req.user._id,
      post: req.params.postId,
    });

    await comment.populate('author', 'username email');

    res.status(201).json({ status: 'success', data: { comment } });
  } catch (error) {
    next(error);
  }
};

// DELETE /posts/:postId/comments/:id
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return next(new AppError('Comment not found.', 404));

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'super-admin') {
      return next(new AppError('You can only delete your own comments.', 403));
    }

    await comment.deleteOne();
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};
