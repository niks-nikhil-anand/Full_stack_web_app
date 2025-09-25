import express from "express";
import multer from "multer";

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads"); // folder must exist
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

router.post("/", upload.single("featuredImage"), (req, res) => {
  try {

    const { title, content } = req.body;
    console.log(title);
    console.log(content);

    const featuredImage = req.file ? req.file.filename : null;
    console.log(featuredImage);

    const newBlog = {
      title,
      content,
      featuredImage,
    };

    return res
      .status(200)
      .json({ message: "Blog Updated successfully", newBlog });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal server error ",
    });
  }
});

export default router;
