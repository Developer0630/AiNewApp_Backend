const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');

// Định nghĩa các endpoint liên quan đến tin tức
router.get('/news', newsController.getNews);
router.get('/search', newsController.searchNews);

module.exports = router;