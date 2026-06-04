const express = require('express');
const router = express.Router();
const { getAnalytics, getPlatformAnalytics } = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.get('/platform', protect, authorize('admin'), getPlatformAnalytics);
router.get('/:restaurantId', protect, authorize('owner', 'admin'), getAnalytics);

module.exports = router;
