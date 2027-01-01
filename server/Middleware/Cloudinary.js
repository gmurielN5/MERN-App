const multer = require('multer');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_HOST,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_SIZE = 10 * 1024 * 1024; // also the limit of a free Cloudinary account
const FORMATS = ['jpg', 'png', 'gif', 'webp', 'avif'];
const MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/avif',
];

const notAnImage = () =>
  Object.assign(new Error('Choose a JPG, PNG, GIF, WebP or AVIF image'), {
    status: 400,
  });

// Multer storage engine that streams uploads straight to Cloudinary.
// The image URL ends up in req.file.path.
const cloudinaryStorage = {
  _handleFile(req, file, callback) {
    const upload = cloudinary.uploader.upload_stream(
      { folder: 'image_blog', format: 'png', allowed_formats: FORMATS },
      (error, result) => {
        // Cloudinary reads the file itself, so it finds the renamed ones
        if (error?.http_code === 400) return callback(notAnImage());
        if (error) return callback(error);
        return callback(null, {
          path: result.secure_url,
          filename: result.public_id,
          size: result.bytes,
        });
      },
    );
    file.stream.on('error', callback);
    file.stream.pipe(upload);
  },

  // Called by multer to undo an upload when the request fails
  _removeFile(req, file, callback) {
    cloudinary.uploader.destroy(file.filename, callback);
  },
};

//parser ==> middleware to call on Route
const parser = multer({
  storage: cloudinaryStorage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, callback) =>
    MIME_TYPES.includes(file.mimetype)
      ? callback(null, true)
      : callback(notAnImage()),
});

module.exports = parser;
