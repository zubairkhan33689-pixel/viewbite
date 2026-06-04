const Subscription = require('../models/Subscription');
const Restaurant = require('../models/Restaurant');

const PLAN_CONFIGS = {
  free:       { menuItems: 10,  models3D: 3,   monthlyScans: 100,   categories: 5,  aiWaiter: false, customBranding: false, advancedAnalytics: false, prioritySupport: false },
  starter:    { menuItems: 50,  models3D: 20,  monthlyScans: 1000,  categories: 20, aiWaiter: false, customBranding: true,  advancedAnalytics: false, prioritySupport: false },
  pro:        { menuItems: 999, models3D: 999, monthlyScans: 10000, categories: 99, aiWaiter: true,  customBranding: true,  advancedAnalytics: true,  prioritySupport: false },
  enterprise: { menuItems: 999, models3D: 999, monthlyScans: 99999, categories: 99, aiWaiter: true,  customBranding: true,  advancedAnalytics: true,  prioritySupport: true  },
};

// GET /api/subscription/my
exports.getMySubscription = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
    const sub = await Subscription.findOne({ restaurant: restaurant._id });
    res.status(200).json({ success: true, subscription: sub, plans: PLAN_CONFIGS });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/subscription/upgrade — Simulate plan upgrade (no real Stripe)
exports.upgradePlan = async (req, res) => {
  try {
    const { plan } = req.body;
    if (!PLAN_CONFIGS[plan]) return res.status(400).json({ success: false, message: 'Invalid plan.' });
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });
    const config = PLAN_CONFIGS[plan];
    const sub = await Subscription.findOneAndUpdate(
      { restaurant: restaurant._id },
      {
        plan,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        limits: { menuItems: config.menuItems, models3D: config.models3D, monthlyScans: config.monthlyScans, categories: config.categories },
        planFeatures: { aiWaiter: config.aiWaiter, customBranding: config.customBranding, advancedAnalytics: config.advancedAnalytics, prioritySupport: config.prioritySupport },
      },
      { new: true, upsert: true }
    );
    res.status(200).json({ success: true, subscription: sub, message: `Successfully upgraded to ${plan} plan!` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/subscriptions — Admin view
exports.getAllSubscriptions = async (req, res) => {
  try {
    const subs = await Subscription.find().populate({ path: 'restaurant', select: 'name logo owner', populate: { path: 'owner', select: 'name email' } }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, subscriptions: subs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
