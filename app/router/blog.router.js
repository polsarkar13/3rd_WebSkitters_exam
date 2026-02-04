const express = require("express");
const router = express.Router();

const blogController = require("../controller/blog.contro");
const authCheck = require("../helper/authcheck");
const validateBlog = require("../middleware/validate.blog");
const upload = require("../config/multer");


router.get("/user/blogs/create", blogController.createBlogPage);


router.post(
  "/api/blogs",  
  upload.single("image"), 
  validateBlog, 
  blogController.createBlog
);


router.get("/api/blogs", blogController.listBlogs);


// router.get("/user/blogs/view/:id", blogController.viewBlog);


// router.get("/user/blogs/edit/:id", authCheck, blogController.editBlogPage);

router.get("/user/blogs/edit/:id", blogController.editBlogPage);


router.post(
  "/user/blogs/edit/:id",
  authCheck,
  upload.single("image"),
  validateBlog,
  blogController.updateBlog
);


router.post("/user/blogs/delete/:id", blogController.deleteBlog);

module.exports = router;
