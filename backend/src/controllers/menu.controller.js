const MenuItem = require('../models/MenuItem');
const Category = require('../models/Category');
const Restaurant = require('../models/Restaurant');
const Subscription = require('../models/Subscription');
const { Analytics } = require('../models/Analytics');

// GET /api/menu/:restaurantId — Public or owner fetch
exports.getMenuItems = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const { category, dietary, available, search, page = 1, limit = 50 } = req.query;
    const query = { restaurant: restaurantId };
    if (category) query.category = category;
    if (dietary) query.dietaryTags = { $in: dietary.split(',') };
    if (available !== undefined) query.isAvailable = available === 'true';
    if (search) query.name = { $regex: search, $options: 'i' };
    const items = await MenuItem.find(query)
      .populate('category', 'name icon')
      .sort({ isFeatured: -1, orderCount: -1, name: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await MenuItem.countDocuments(query);
    res.status(200).json({ success: true, items, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/menu/item/:id — Get single item + track view
exports.getMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    ).populate('category', 'name icon');
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });
    res.status(200).json({ success: true, item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/menu — Create menu item
exports.createMenuItem = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
    const sub = await Subscription.findOne({ restaurant: restaurant._id });
    if (sub) {
      const itemCount = await MenuItem.countDocuments({ restaurant: restaurant._id });
      if (itemCount >= sub.limits.menuItems) {
        return res.status(403).json({ success: false, message: `Your ${sub.plan} plan allows max ${sub.limits.menuItems} menu items. Please upgrade.` });
      }
    }
    const payload = { ...req.body, restaurant: restaurant._id };
    if (payload.model3D) payload.has3DModel = true;
    else if (payload.model3D === '') payload.has3DModel = false;
    const item = await MenuItem.create(payload);
    if (sub) { sub.usage.menuItems = (sub.usage.menuItems || 0) + 1; await sub.save(); }
    res.status(201).json({ success: true, item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/menu/:id — Update menu item
exports.updateMenuItem = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    const item = await MenuItem.findOne({ _id: req.params.id, restaurant: restaurant._id });
    if (!item) return res.status(404).json({ success: false, message: 'Item not found or unauthorized.' });
    const payload = { ...req.body };
    if (payload.model3D) payload.has3DModel = true;
    else if (payload.model3D === '') payload.has3DModel = false;
    const updated = await MenuItem.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true }).populate('category', 'name icon');
    res.status(200).json({ success: true, item: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/menu/:id
exports.deleteMenuItem = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    const item = await MenuItem.findOne({ _id: req.params.id, restaurant: restaurant._id });
    if (!item) return res.status(404).json({ success: false, message: 'Item not found or unauthorized.' });
    await item.deleteOne();
    const sub = await Subscription.findOne({ restaurant: restaurant._id });
    if (sub && sub.usage.menuItems > 0) { sub.usage.menuItems -= 1; await sub.save(); }
    res.status(200).json({ success: true, message: 'Menu item deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/menu/:id/toggle — Toggle availability
exports.toggleAvailability = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    const item = await MenuItem.findOne({ _id: req.params.id, restaurant: restaurant._id });
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });
    item.isAvailable = !item.isAvailable;
    await item.save();
    res.status(200).json({ success: true, isAvailable: item.isAvailable });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/menu/item/:id/ar-view — Track AR view
exports.trackArView = async (req, res) => {
  try {
    await MenuItem.findByIdAndUpdate(req.params.id, { $inc: { arViewCount: 1 } });
    const item = await MenuItem.findById(req.params.id);
    if (item) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      await Analytics.findOneAndUpdate(
        { restaurant: item.restaurant, date: today },
        { $inc: { arViews: 1 } },
        { upsert: true, new: true }
      );
    }
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- Category Controllers ---
exports.getCategories = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const categories = await Category.find({ restaurant: restaurantId, isActive: true }).sort({ order: 1, name: 1 });
    res.status(200).json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    const category = await Category.create({ ...req.body, restaurant: restaurant._id });
    res.status(201).json({ success: true, category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, restaurant: restaurant._id },
      req.body, { new: true }
    );
    res.status(200).json({ success: true, category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    await Category.findOneAndDelete({ _id: req.params.id, restaurant: restaurant._id });
    res.status(200).json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
