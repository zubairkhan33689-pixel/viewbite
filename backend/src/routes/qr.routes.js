const express = require('express');
const router = express.Router();
const { getQRCode, downloadQRCode, trackScan } = require('../controllers/qr.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.get('/:restaurantId', protect, authorize('owner', 'admin'), getQRCode);
router.get('/:restaurantId/download', protect, authorize('owner', 'admin'), downloadQRCode);
router.post('/track', trackScan); // Public - no auth needed

module.exports = router;
