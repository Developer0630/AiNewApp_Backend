const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');

// Thêm cổng kết nối cho Comment & Rating bài viết
router.post('/comments', commentController.addComment); // Gửi dữ liệu lên
router.get('/comments', commentController.getComments); // Lấy dữ liệu về

module.exports = router;