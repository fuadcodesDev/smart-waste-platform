const express = require("express");
const { verifyToken } = require("../middleware/auth");
const upload = require("../middleware/upload");
const { uploadImage } = require("../config/cloudinary");

const router = express.Router();

router.post("/", verifyToken, (req, res) => {
  // We call multer by hand so we can return friendly error messages
  upload.single("image")(req, res, async (error) => {
    if (error) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "Image must be 2 MB or smaller" });
      }
      return res.status(400).json({ message: error.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Please choose an image" });
    }

    try {
      const result = await uploadImage(req.file.buffer);
      res.json({ url: result.secure_url, publicId: result.public_id });
    } catch (uploadError) {
      res.status(500).json({ message: "Image upload failed" });
    }
  });
});

module.exports = router;