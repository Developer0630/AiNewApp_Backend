const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middlewares/authMiddleware'); 

router.get('/admin/stats', isAdmin, adminController.getSystemStats);
router.post('/admin/toggle-ai', isAdmin, adminController.toggleAiSystem);
router.delete('/admin/comments/:id', isAdmin, adminController.deleteCommentByAdmin);
router.get('/admin/all-comments', isAdmin, adminController.getAllComments);

module.exports = router;