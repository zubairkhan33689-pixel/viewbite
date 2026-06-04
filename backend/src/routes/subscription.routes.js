const express = require('express');
const router = express.Router();
const { getMySubscription, upgradePlan, getAllSubscriptions } = require('../controllers/subscription.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.get('/my', protect, authorize('owner'), getMySubscription);
router.post('/upgrade', protect, authorize('owner'), upgradePlan);
router.get('/all', protect, authorize('admin'), getAllSubscriptions);

module.exports = router;
