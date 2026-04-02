const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/auth');
const { validate, updateUserSchema } = require('../middleware/validate');

router.use(protect);

router.get('/', restrictTo('admin', 'super-admin'), userController.getAllUsers);
router.get('/:id', userController.getUser);
router.patch('/:id', validate(updateUserSchema), userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
