const multer = require("multer")
const cloudinary = require("cloudinary").v2

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_HOST,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Multer storage engine that streams uploads straight to Cloudinary.
// The image URL ends up in req.file.path.
const cloudinaryStorage = {
  _handleFile(req, file, callback) {
    const upload = cloudinary.uploader.upload_stream(
      { folder: "image_blog", format: "png" },
      (error, result) => {
        if (error) return callback(error)
        return callback(null, {
          path: result.secure_url,
          filename: result.public_id,
          size: result.bytes,
        })
      }
    )
    file.stream.on("error", callback)
    file.stream.pipe(upload)
  },

  // Called by multer to undo an upload when the request fails
  _removeFile(req, file, callback) {
    cloudinary.uploader.destroy(file.filename, callback)
  },
}

//parser ==> middleware to call on Route
const parser = multer({ storage: cloudinaryStorage })

module.exports = parser
