const { Analytics } = require('../models/Analytics');
const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');

// GET /api/analytics/:restaurantId — Owner analytics
exports.getAnalytics = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ _id: req.params.restaurantId, owner: req.user.id });
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });

    const { period = '7d' } = req.query;
    const days = period === '30d' ? 30 : period === '90d' ? 90 : 7;
    const startDate = new Date(); startDate.setDate(startDate.getDate() - days);

    const analyticsData = await Analytics.find({
      restaurant: restaurant._id,
      date: { $gte: startDate },
    }).sort({ date: 1 });

    // Summary stats
    const totalScans = analyticsData.reduce((sum, d) => sum + d.totalScans, 0);
    const totalARViews = analyticsData.reduce((sum, d) => sum + d.arViews, 0);
    const totalMenuViews = analyticsData.reduce((sum, d) => sum + d.menuViews, 0);

    // Top items
    const topItems = await MenuItem.find({ restaurant: restaurant._id })
      .sort({ viewCount: -1 })
      .limit(5)
      .select('name image viewCount arViewCount price category');

    // Daily chart data
    const chartData = analyticsData.map((d) => ({
      date: d.date.toISOString().split('T')[0],
      scans: d.totalScans,
      arViews: d.arViews,
      menuViews: d.menuViews,
    }));

    res.status(200).json({
      success: true,
      summary: {
        totalScans: restaurant.totalScans,
        periodScans: totalScans,
        arViews: totalARViews,
        menuViews: totalMenuViews,
      },
      chartData,
      topItems,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/analytics — Platform-wide analytics
exports.getPlatformAnalytics = async (req, res) => {
  try {
    const totalRestaurants = await Restaurant.countDocuments();
    const approvedRestaurants = await Restaurant.countDocuments({ isApproved: true });
    const totalItems = await MenuItem.countDocuments();
    const totalScans = await Restaurant.aggregate([{ $group: { _id: null, total: { $sum: '$totalScans' } } }]);

    const recentRestaurants = await Restaurant.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name logo isApproved createdAt totalScans')
      .populate('owner', 'name email');

    res.status(200).json({
      success: true,
      stats: {
        totalRestaurants,
        approvedRestaurants,
        pendingApproval: totalRestaurants - approvedRestaurants,
        totalMenuItems: totalItems,
        totalScans: totalScans[0]?.total || 0,
      },
      recentRestaurants,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
