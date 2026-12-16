const bcrypt = require("bcryptjs");
const { validationResult } = require("express-validator");
const User = require("../models/User");

function showRegister(req, res) {
  res.render("auth/register", { errors: [], formData: {} });
}

async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("auth/register", {
      errors: errors.array(),
      formData: req.body
    });
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.status(409).render("auth/register", {
      errors: [{ msg: "An account with this email already exists." }],
      formData: req.body
    });
  }

  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = await User.create({ name, email, passwordHash });

  // Regenerate the session after authentication to reduce session-fixation risk.
  req.session.regenerate((err) => {
    if (err) return res.status(500).send("Could not start your session.");
    req.session.user = { id: user._id.toString(), name: user.name, email: user.email };
    req.session.save((saveErr) => {
      if (saveErr) return res.status(500).send("Could not save your session.");
      res.redirect("/tasks");
    });
  });
}

function showLogin(req, res) {
  res.render("auth/login", { errors: [], formData: {} });
}

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("auth/login", {
      errors: errors.array(),
      formData: req.body
    });
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.passwordHash)
    : false;

  if (!passwordMatches) {
    return res.status(401).render("auth/login", {
      errors: [{ msg: "Invalid email or password." }],
      formData: req.body
    });
  }

  req.session.regenerate((err) => {
    if (err) return res.status(500).send("Could not start your session.");
    req.session.user = { id: user._id.toString(), name: user.name, email: user.email };
    req.session.save((saveErr) => {
      if (saveErr) return res.status(500).send("Could not save your session.");
      res.redirect("/tasks");
    });
  });
}

function logout(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("taskmanager.sid");
    res.redirect("/login");
  });
}

module.exports = { showRegister, register, showLogin, login, logout };
