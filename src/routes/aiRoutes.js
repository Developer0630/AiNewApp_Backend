const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// Định nghĩa endpoint liên quan đến AI
router.post('/summarize', aiController.summarize);

module.exports = router;