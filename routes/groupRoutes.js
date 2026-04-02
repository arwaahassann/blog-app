const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const { protect, restrictTo } = require('../middleware/auth');
const { validate, groupSchema } = require('../middleware/validate');

router.use(protect);

router.get('/', groupController.getAllGroups);
router.get('/:id', groupController.getGroup);

router.post('/', restrictTo('admin', 'super-admin'), validate(groupSchema), groupController.createGroup);
router.delete('/:id', restrictTo('super-admin'), groupController.deleteGroup);

// Member management
router.post('/:id/members', groupController.addMember);
router.delete('/:id/members/:userId', groupController.removeMember);

// Permission management
router.post('/:id/permissions', groupController.grantPostPermission);
router.delete('/:id/permissions/:userId', groupController.revokePostPermission);

module.exports = router;
