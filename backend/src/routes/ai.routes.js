const express = require('express');
const router = express.Router();
const { getRecommendations, virtualWaiterChat } = require('../controllers/ai.controller');

// Public routes (customers use these)
router.post('/recommend', getRecommendations);
router.post('/chat', virtualWaiterChat);

module.exports = router;
