const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/authMiddleware'); 

router.get('/stats', isAdmin, adminController.getSystemStats);
router.get('/all-comments', isAdmin, adminController.getAllComments);
router.delete('/comment/:id', isAdmin, adminController.deleteCommentByAdmin);
router.post('/toggle-ai', isAdmin, adminController.toggleAiSystem);

module.exports = router;