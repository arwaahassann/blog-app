const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const commentController = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const { upload, uploadOnImageKit } = require('../middleware/upload');
const { validate, postSchema, updatePostSchema, commentSchema } = require('../middleware/validate');

router.use(protect);

router.get('/', postController.getAllPosts);
router.get('/user/:userId', postController.getUserPosts);
router.get('/:id', postController.getPost);

router.post(
  '/',
  upload.array('images', 10),
  uploadOnImageKit,
  validate(postSchema),
  postController.createPost
);

router.patch(
  '/:id',
  upload.array('images', 10),
  (req, res, next) => {
    // Images are optional on update
    if (req.files && req.files.length > 0) {
      const { uploadOnImageKit } = require('../middleware/upload');
      return uploadOnImageKit(req, res, next);
    }
    next();
  },
  validate(updatePostSchema),
  postController.updatePost
);

router.delete('/:id', postController.deletePost);
router.post('/:id/like', postController.likePost);

// Comments (nested under posts)
router.get('/:postId/comments', commentController.getComments);
router.post('/:postId/comments', validate(commentSchema), commentController.createComment);
router.delete('/:postId/comments/:id', commentController.deleteComment);

module.exports = router;
