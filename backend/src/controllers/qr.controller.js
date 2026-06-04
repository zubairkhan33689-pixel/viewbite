const QRCode = require('qrcode');
const Restaurant = require('../models/Restaurant');
const { QRRecord } = require('../models/Analytics');

// GET /api/qr/:restaurantId — Generate or fetch QR
exports.getQRCode = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.restaurantId);
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });

    const menuUrl = `${process.env.FRONTEND_URL}/menu/${restaurant._id}`;

    // Generate QR code as data URL
    const qrDataUrl = await QRCode.toDataURL(menuUrl, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 1,
      color: { dark: '#1e1b4b', light: '#FFFFFF' },
      width: 512,
    });

    // Also generate SVG
    const qrSvg = await QRCode.toString(menuUrl, { type: 'svg', errorCorrectionLevel: 'H' });

    res.status(200).json({
      success: true,
      qrDataUrl,
      qrSvg,
      menuUrl,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/qr/:restaurantId/download — Download as PNG buffer
exports.downloadQRCode = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.restaurantId);
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found.' });

    const menuUrl = `${process.env.FRONTEND_URL}/menu/${restaurant._id}`;
    const buffer = await QRCode.toBuffer(menuUrl, {
      errorCorrectionLevel: 'H',
      type: 'png',
      quality: 0.95,
      margin: 2,
      color: { dark: '#1e1b4b', light: '#FFFFFF' },
      width: 1024,
    });

    res.set({
      'Content-Type': 'image/png',
      'Content-Disposition': `attachment; filename="viewbite-qr-${restaurant.slug || restaurant._id}.png"`,
    });
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/qr/track — Track QR scan
exports.trackScan = async (req, res) => {
  try {
    const { restaurantId } = req.body;
    await QRRecord.findOneAndUpdate(
      { restaurant: restaurantId },
      { $inc: { scanCount: 1 }, $set: { lastScanned: new Date() } },
      { upsert: true, new: true }
    );
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
