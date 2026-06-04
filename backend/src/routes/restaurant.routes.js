const express = require('express');
const router = express.Router();
const {
  getMyRestaurant, updateMyRestaurant, getPublicRestaurant,
  getAllRestaurants, approveRestaurant, featureRestaurant
} = require('../controllers/restaurant.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

// Owner routes
router.get('/my', protect, authorize('owner'), getMyRestaurant);
router.put('/my', protect, authorize('owner'), updateMyRestaurant);

// Public route
router.get('/:id/public', getPublicRestaurant);

// Admin routes
router.get('/', protect, authorize('admin'), getAllRestaurants);
router.put('/:id/approve', protect, authorize('admin'), approveRestaurant);
router.put('/:id/featured', protect, authorize('admin'), featureRestaurant);

module.exports = router;
