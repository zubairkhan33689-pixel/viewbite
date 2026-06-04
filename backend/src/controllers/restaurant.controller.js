const Restaurant = require('../models/Restaurant');
const Subscription = require('../models/Subscription');
const MenuItem = require('../models/MenuItem');
const { Analytics } = require('../models/Analytics');

// GET /api/restaurants/my — Get owner's restaurant
exports.getMyRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id }).populate('subscription');
    if (!restaurant) return res.status(404).json({ success: false, message: 'No restaurant found. Please set one up.' });
    res.status(200).json({ success: true, restaurant });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/restaurants/my — Update owner's restaurant
exports.updateMyRestaurant = async (req, res) => {
  try {
    const allowedFields = ['name', 'description', 'cuisine', 'location', 'contactPhone', 'contactEmail', 'website', 'socialLinks', 'kitchenStatus', 'preparationStatus', 'hygieneScore', 'primaryColor', 'accentColor', 'logo', 'coverImage'];
    const updates = {};
    allowedFields.forEach((field) => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });
    const restaurant = await Restaurant.findOneAndUpdate({ owner: req.user.id }, updates, { new: true, runValidators: true }).populate('subscription');
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
    res.status(200).json({ success: true, restaurant });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/restaurants/:id/public — Public menu view (no auth)
exports.getPublicRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).select('-owner -subscription -qrCodePublicId');
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found.' });
    }
    const isPublic = restaurant.isApproved && restaurant.isActive;
    if (isPublic) {
      restaurant.totalScans += 1;
      await restaurant.save({ validateBeforeSave: false });
      const today = new Date(); today.setHours(0, 0, 0, 0);
      await Analytics.findOneAndUpdate(
        { restaurant: restaurant._id, date: today },
        { $inc: { totalScans: 1, menuViews: 1 } },
        { upsert: true, new: true }
      );
    }
    res.status(200).json({ success: true, restaurant, isPublic });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/restaurants — Admin: get all
exports.getAllRestaurants = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = {};
    if (status === 'approved') query.isApproved = true;
    if (status === 'pending') query.isApproved = false;
    if (search) query.name = { $regex: search, $options: 'i' };
    const restaurants = await Restaurant.find(query)
      .populate('owner', 'name email')
      .populate('subscription', 'plan status')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await Restaurant.countDocuments(query);
    res.status(200).json({ success: true, restaurants, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/restaurants/:id/approve
exports.approveRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, { isApproved: req.body.approve !== false }, { new: true });
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
    res.status(200).json({ success: true, restaurant });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/admin/restaurants/:id/featured
exports.featureRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, { isFeatured: req.body.featured !== false }, { new: true });
    res.status(200).json({ success: true, restaurant });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
