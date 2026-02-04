const Blog = require("../model/blog.model");

class BlogController {
  async createBlogPage(req, res) {
    try {
      res.render("blog/create", {
        success: req.flash("success"),
        error: req.flash("error"),
      });
    } catch (error) {
      console.log(error.message);
    }
  }

  async createBlog(req, res) {
    try {
      const { title, description } = req.body;

      if (!req.session.userId) {
        req.flash("error", "You must be logged in to create a blog");
        return res.redirect("/api/auth/login");
      }

      if (!req.file) {
        req.flash("error", "Please upload a blog image");
        return res.redirect("/user/blogs/create");
      }

      const newBlog = await Blog.create({
        title,
        image:"default",
        description,
        user: req.session.userId,
      });

      req.flash("success", "Blog created successfully!");
      res.redirect("/user/blogs");
    } catch (err) {
      console.log(err.message);
      req.flash("error", "Something went wrong!");
      res.redirect("/user/blogs/create");
    }
  }

  // List all blogs for logged-in user
  async listBlogs(req, res) {
    // console.log("hello");
    try {
      if (!req.session.userId) {
        return res.redirect("/api/auth/login");
      }

      const blogs = await Blog.find({ user: req.session.userId }).sort({
        createdAt: -1,
      });

      res.render("blog/blogs", {
        blogs,
        success: req.flash("success"),
        error: req.flash("error"),
      });
    } catch (error) {
      console.log(error.message);
      req.flash("error", "Unable to fetch blogs");
      res.redirect("/api/user/dashboard");
    }
  }

//   Update Blog page render

 async editBlogPage(req, res) {
  try {
    const blogId = req.params.id;

    const blog = await Blog.findById(blogId);

    if (!blog) {
      req.flash("error", "Blog not found");
      return res.redirect("/user/blogs");
    }

    res.render("blog/editblog", {
      blog,
      success: req.flash("success"),
      error: req.flash("error"),
    });
  } catch (error) {
    console.log(error.message);
    req.flash("error", "Something went wrong");
    res.redirect("/user/blogs");
  }
}


//   Update Blog
  async updateBlog(req, res) {
    try {
      const blogId = req.params.id;
      const { title, description } = req.body;

      const blog = await Blog.findById(blogId);
      if (!blog) {
        req.flash("error", "Blog not found");
        return res.redirect("/user/blogs");
      }

      // Ensure user owns this blog
      if (blog.user.toString() !== req.session.userId) {
        req.flash("error", "You are not authorized to update this blog");
        return res.redirect("/user/blogs");
      }

      // Update fields
      blog.title = title;
      blog.description = description;

      // If new image uploaded
      if (req.file) {
        blog.image = `/uploads/${req.file.filename}`;
      }

      await blog.save();

      req.flash("success", "Blog updated successfully!");
      res.redirect("/api/blogs");
    } catch (error) {
      console.log(error.message);
      req.flash("error", "Unable to update blog");
      res.redirect("/api/blogs");
    }
  }

  // Delete Blog
  // Soft Delete Blog
async deleteBlog(req, res) {
  try {
    const blogId = req.params.id;
    const blog = await Blog.findById(blogId);

    if (!blog) {
      req.flash("error", "Blog not found");
      return res.redirect("/api/blogs");
    }

    // Soft delete
    blog.isDelete = true;
    await blog.save();
    console.log("blog",blog)

    req.flash("success", "Blog deleted successfully!");
    res.redirect("/api/blogs");
  } catch (error) {
    console.log(error.message);
    req.flash("error", "Unable to delete blog");
    res.redirect("/api/blogs");
  }
}

  // View Blog
//   async viewBlog(req, res) {
//     try {
//       const blogId = req.params.id;
//       const blog = await Blog.findById(blogId).populate("user", "name email");

//       if (!blog) {
//         req.flash("error", "Blog not found");
//         return res.redirect("/user/blogs");
//       }

//       res.render("blog/view", {
//         blog,
//         success: req.flash("success"),
//         error: req.flash("error"),
//       });
//     } catch (error) {
//       console.log(error.message);
//       req.flash("error", "Unable to view blog");
//       res.redirect("/user/blogs");
//     }
//   }
}

module.exports = new BlogController();
