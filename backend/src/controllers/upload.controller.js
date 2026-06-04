const cloudinary = require('../config/cloudinary');

// Check if cloudinary is properly configured
const isCloudinaryConfigured = () => {
  return process.env.CLOUDINARY_CLOUD_NAME &&
         process.env.CLOUDINARY_CLOUD_NAME !== 'placeholder' &&
         process.env.CLOUDINARY_API_KEY &&
         process.env.CLOUDINARY_API_KEY !== 'placeholder';
};

const uploadToCloudinary = (buffer, options) => {
  const streamifier = require('streamifier');
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

// Mock response when Cloudinary not configured
const mockUploadResponse = (filename) => ({
  url: `https://via.placeholder.com/400x300?text=${encodeURIComponent(filename)}`,
  publicId: `mock_${Date.now()}`,
});

// POST /api/upload/image
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });

    if (!isCloudinaryConfigured()) {
      const mock = mockUploadResponse('Food+Image');
      return res.status(200).json({ success: true, url: mock.url, publicId: mock.publicId, note: 'Mock URL — add Cloudinary credentials for real uploads' });
    }

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'viewbite/images',
      resource_type: 'image',
      transformation: [{ width: 1200, quality: 'auto', fetch_format: 'auto' }],
    });
    res.status(200).json({ success: true, url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Image upload failed: ' + err.message });
  }
};

// POST /api/upload/model
exports.upload3DModel = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No .glb file uploaded.' });

    if (!isCloudinaryConfigured()) {
      return res.status(200).json({
        success: true,
        url: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
        publicId: `mock_model_${Date.now()}`,
        note: 'Mock 3D model URL — add Cloudinary credentials for real 3D model uploads',
      });
    }

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'viewbite/models',
      resource_type: 'raw',
      format: 'glb',
    });
    res.status(200).json({ success: true, url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    res.status(500).json({ success: false, message: '3D model upload failed: ' + err.message });
  }
};

// POST /api/upload/logo
exports.uploadLogo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });

    if (!isCloudinaryConfigured()) {
      const mock = mockUploadResponse('Logo');
      return res.status(200).json({ success: true, url: mock.url, publicId: mock.publicId, note: 'Mock URL — add Cloudinary credentials' });
    }

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'viewbite/logos',
      resource_type: 'image',
      transformation: [{ width: 400, height: 400, crop: 'fill', quality: 'auto' }],
    });
    res.status(200).json({ success: true, url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Logo upload failed: ' + err.message });
  }
};

// DELETE /api/upload
exports.deleteFile = async (req, res) => {
  try {
    const { publicId } = req.body;
    if (!publicId) return res.status(400).json({ success: false, message: 'publicId is required.' });
    if (isCloudinaryConfigured() && !publicId.startsWith('mock_')) {
      await cloudinary.uploader.destroy(publicId);
    }
    res.status(200).json({ success: true, message: 'File deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
