const Joi = require("joi");

// Blog validation schema
const blogValidation = Joi.object({
  title: Joi.string().min(3).max(150).required().messages({
    "string.empty": "Title is required",
    "string.min": "Title must be at least 3 characters",
    "string.max": "Title must be less than 150 characters",
  }),
  description: Joi.string().min(10).required().messages({
    "string.empty": "Description is required",
    "string.min": "Description must be at least 10 characters",
  }),
});

// Middleware to validate blog
const validateBlog = (req, res, next) => {
  // Multer file check
  if (!req.file) {
    req.flash("error", "Blog image is required");
    return res.redirect("/user/blogs/create");
  }

  // Validate body fields
  const { error } = blogValidation.validate(req.body);
  if (error) {
    req.flash("error", error.details[0].message);
    return res.redirect("/user/blogs/create");
  }

  next();
};

module.exports = validateBlog;
