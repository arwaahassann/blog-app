const multer = require('multer');
const imagekit = require('../config/imagekit');
const AppError = require('../utils/AppError');

// Store files in memory buffer
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files are allowed.', 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
});

// Upload files to ImageKit and attach URLs to req.imageUrls
const uploadOnImageKit = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next(new AppError('Please upload at least one image.', 400));
    }

    const uploadPromises = req.files.map((file) => {
      return imagekit.files.upload({
        file: file.buffer.toString('base64'),
        fileName: `${Date.now()}-${file.originalname}`,
        folder: '/blog-posts',
      });
    });

    const results = await Promise.all(uploadPromises);
    req.imageUrls = results.map((r) => r.url);
    next();
  } catch (error) {
    next(new AppError('Image upload failed. Please try again.', 500));
  }
};

module.exports = { upload, uploadOnImageKit };
