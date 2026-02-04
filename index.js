require("dotenv").config()
const express = require ("express")
const app = express()
const session = require("express-session");
const flash = require("connect-flash");

const cookieParser = require("cookie-parser");
app.use(cookieParser());


app.use(session({
    secret: "supersecretkey",
    resave: false,
    saveUninitialized: true
}));
app.use(flash());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
   res.locals.session = req.session;
  next();
});

// plugin

app.use(express.json({limit:"150kb"}));
app.use(express.urlencoded({ extended: true }));

// Database
const Dbconnect = require("./app/config/db")
Dbconnect()
app.set("view engine","ejs");
app.set("views","views")


const userRouter = require ("./app/router/user.router")
app.use(userRouter)

const blogRouter = require ("./app/router/blog.router")
app.use(blogRouter)


const port = process.env.PORT;

app.listen (port , ()=>{
    console.log(`Server Running at http://localhost:${port}`)
})