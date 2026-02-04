require("dotenv").config();
const userModel = require("../model/user.model");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

class userController {
  async registerPage(req, res) {
    try {
      res.render("user/register");
    } catch (error) {
      console.log(error.message);
    }
  }
  async loginPage(req, res) {
    try {
      res.render("user/login");
    } catch (error) {
      console.log(error.message);
    }
  }

  async registerUser(req, res) {
    try {
      const { name, email, password ,role} = req.body;
      const hasspass = await bcrypt.hash(password, 10);
      const newUser = await userModel.create({
        name,
        email,
        role,
        password: hasspass,
      });
      req.flash("success", "Account created successfully");
      res.redirect("/api/auth/login");
    } catch (error) {
      console.log(error.message);
    }
  }

  async loginUser(req,res){
    try {
        const {email , password} = req.body;
        const findUser = await userModel.findOne({email});

        if (!findUser){
            req.flash("error", "Invalid email or password");
            return res.redirect("/api/auth/login");
        }

        const isMatch = await bcrypt.compare(password , findUser.password);
        if (!isMatch){
            req.flash("error", "Wrong password");
            return res.redirect("/api/auth/login");
        }

        // Store user info in session
        req.session.userId = findUser._id;
        req.session.userName = findUser.name;
        req.session.role = findUser.role;

        const token = jwt.sign(
        { id: findUser._id, email: findUser.email },
        process.env.JWT_SECRET,
        { expiresIn: "5h" }
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

        // Redirect based on role
        if (findUser.role === "admin") {
            return res.redirect("/api/admin/dashboard");
        } else {
            return res.redirect("/api/user/dashboard");  // ✅ redirect, not render
        }

    } catch (error) {
        console.log(error.message);
        req.flash("error", "Something went wrong");
        res.redirect("/api/auth/login");
    }
}


     async userdashboardPage(req, res) {
    try {
     res.render("user/dashboard", {
    userName: req.session.userName,
    role: req.session.role
});

    } catch (error) {
      console.log(error.message);
    }
  }
  async admindashboardPage(req, res) {
  try {
    
    const allUsers = await userModel.find({role:"user"}).select("name email role createdAt"); 
    
    res.render("admin/dashboard", {
      userName: req.session.userName,
      role: req.session.role,
      users: allUsers, 
    });

  } catch (error) {
    console.log(error.message);
    req.flash("error", "Unable to fetch users");
    res.redirect("/api/auth/login");
  }
}


async deleteUser(req, res) {
  try {
    const userId = req.params.id;
    const user = await userModel.findById(userId);
    if (!user) {
      req.flash("error", "User not found");
      return res.redirect("/api/admin/dashboard");
    }
 
    await userModel.findByIdAndDelete(userId);

    req.flash("success", "User deleted successfully");
    res.redirect("/api/admin/dashboard");

  } catch (error) {
    console.log(error.message);
    req.flash("error", "Something went wrong");
    res.redirect("/api/admin/dashboard");
  }
}

}



module.exports = new userController();
