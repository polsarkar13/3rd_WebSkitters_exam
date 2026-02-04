const express = require("express")
const router = express.Router()

const userController = require ("../controller/user.contro")
const authCheck = require("../helper/authcheck")

// signup
router.get("/api/auth/register",userController.registerPage)
router.post("/api/auth/register",userController.registerUser)



// login
router.get("/api/auth/login",userController.loginPage)
router.post("/api/auth/login",userController.loginUser)
router.get("/api/user/dashboard",userController.userdashboardPage)
router.get("/api/admin/dashboard",authCheck(),userController.admindashboardPage)
router.delete("/admin/delete-user/:id",userController.deleteUser)








module.exports = router