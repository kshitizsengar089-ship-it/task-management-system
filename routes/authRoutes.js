const express = require("express");
const { body } = require("express-validator");
const authController = require("../controllers/authController");
const { requireGuest, requireAuth } = require("../middleware/auth");

const router = express.Router();

const registerValidation = [
  body("name").trim().isLength({ min: 2, max: 60 }).withMessage("Name must be 2–60 characters."),
  body("email").trim().isEmail().withMessage("Enter a valid email address."),
  body("password").isLength({ min: 8 }).withMessage("Password must contain at least 8 characters.")
];

const loginValidation = [
  body("email").trim().isEmail().withMessage("Enter a valid email address."),
  body("password").notEmpty().withMessage("Enter your password.")
];

router.get("/register", requireGuest, authController.showRegister);
router.post("/register", requireGuest, registerValidation, authController.register);
router.get("/login", requireGuest, authController.showLogin);
router.post("/login", requireGuest, loginValidation, authController.login);
router.post("/logout", requireAuth, authController.logout);

module.exports = router;
