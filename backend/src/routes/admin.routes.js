const express = require('express');
const router = express.Router();
const {
  getAllUsers, toggleUserStatus,
  getSupportTickets, updateTicket, createSupportTicket,
} = require('../controllers/admin.controller');
const { getAnalytics: getRestaurantAnalytics, getPlatformAnalytics } = require('../controllers/analytics.controller');
const { getAllRestaurants, approveRestaurant, featureRestaurant } = require('../controllers/restaurant.controller');
const { getAllSubscriptions } = require('../controllers/subscription.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

// Admin-only guard for all routes
router.use(protect, authorize('admin'));

// Users
router.get('/users', getAllUsers);
router.put('/users/:id/toggle', toggleUserStatus);

// Restaurants
router.get('/restaurants', getAllRestaurants);
router.put('/restaurants/:id/approve', approveRestaurant);
router.put('/restaurants/:id/featured', featureRestaurant);

// Analytics
router.get('/analytics', getPlatformAnalytics);

// Subscriptions
router.get('/subscriptions', getAllSubscriptions);

// Support Tickets
router.get('/tickets', getSupportTickets);
router.put('/tickets/:id', updateTicket);

module.exports = router;
