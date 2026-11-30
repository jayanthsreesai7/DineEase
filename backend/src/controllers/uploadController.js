const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

// @desc    Upload an image to Cloudinary (if configured) or serve from local /uploads
// @route   POST /api/upload
// @access  Private/Admin
const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please attach an image file.');
    }

    if (isCloudinaryConfigured) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'dineease',
      });
      // Remove temporary local file after uploading to Cloudinary
      fs.unlink(req.file.path, () => {});
      return res.json({
        success: true,
        data: {
          url: result.secure_url,
          provider: 'cloudinary',
        },
      });
    }

    // Local disk fallback served at /uploads/<filename>
    const localUrl = `/uploads/${req.file.filename}`;
    res.json({
      success: true,
      data: {
        url: localUrl,
        provider: 'local',
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadImage };
