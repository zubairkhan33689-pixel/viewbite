const express = require('express');
const router = express.Router();
const { uploadImage, upload3DModel, uploadLogo, deleteFile } = require('../controllers/upload.controller');
const { uploadImage: imageMiddleware, uploadModel, uploadAny } = require('../middleware/upload.middleware');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

router.post('/image', protect, authorize('owner', 'admin'), imageMiddleware.single('image'), uploadImage);
router.post('/model', protect, authorize('owner', 'admin'), uploadModel.single('model'), upload3DModel);
router.post('/logo', protect, authorize('owner', 'admin'), imageMiddleware.single('logo'), uploadLogo);
router.delete('/', protect, authorize('owner', 'admin'), deleteFile);

module.exports = router;
