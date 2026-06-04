const express = require('express');
const router = express.Router();
const {
  getMenuItems, getMenuItem, createMenuItem, updateMenuItem,
  deleteMenuItem, toggleAvailability, trackArView,
  getCategories, createCategory, updateCategory, deleteCategory,
} = require('../controllers/menu.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

// Public routes
router.get('/:restaurantId', getMenuItems);
router.get('/item/:id', getMenuItem);
router.post('/item/:id/ar-view', trackArView);

// Categories (public)
router.get('/categories/:restaurantId', getCategories);

// Owner routes
router.post('/', protect, authorize('owner'), createMenuItem);
router.put('/:id', protect, authorize('owner'), updateMenuItem);
router.delete('/:id', protect, authorize('owner'), deleteMenuItem);
router.patch('/:id/toggle', protect, authorize('owner'), toggleAvailability);

// Category management
router.post('/categories', protect, authorize('owner'), createCategory);
router.put('/categories/:id', protect, authorize('owner'), updateCategory);
router.delete('/categories/:id', protect, authorize('owner'), deleteCategory);

module.exports = router;
