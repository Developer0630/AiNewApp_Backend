const express = require('express');
const router = express.Router();
const bookmarkController = require('../controllers/bookmarkController');

router.post('/bookmarks', bookmarkController.saveBookmark);
router.get('/bookmarks', bookmarkController.getAllBookmarks);
router.delete('/bookmarks/:id', bookmarkController.deleteBookmark); // Thêm route xóa bookmark
module.exports = router;