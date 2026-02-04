const jwt = require("jsonwebtoken");


function authCheck(requiredRole = null) {
  return (req, res, next) => {
    try {
     
      if (!req.session || !req.session.userId) {
        req.flash("error", "Please log in first");
        return res.redirect("/api/auth/login");
      }

     
      if (requiredRole && req.session.role !== requiredRole) {
        req.flash("error", "You are not authorized to access this page");
        return res.redirect("/api/auth/login");
      }

     
      const token = req.cookies.token;
      if (!token) {
        req.flash("error", "Please log in first");
        return res.redirect("/api/auth/login");
      }

      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // Attach user info to request

      next();
    } catch (err) {
      console.error(err.message);
      req.flash("error", "Session expired or invalid token");
      res.redirect("/api/auth/login");
    }
  };
}

module.exports = authCheck;
