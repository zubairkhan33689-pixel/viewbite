const multer = require('multer');
const path = require('path');

// Memory storage - files go to Cloudinary directly
const storage = multer.memoryStorage();

const fileFilter = (allowedTypes) => (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Only ${allowedTypes.join(', ')} files are allowed`), false);
  }
};

const uploadImage = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: fileFilter(['.jpg', '.jpeg', '.png', '.webp', '.gif']),
});

const uploadModel = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: fileFilter(['.glb', '.gltf']),
});

const uploadAny = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
});

module.exports = { uploadImage, uploadModel, uploadAny };
