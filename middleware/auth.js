function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.flash("error", "Please log in to continue.");
    return res.redirect("/login");
  }
  next();
}

function requireGuest(req, res, next) {
  if (req.session.user) return res.redirect("/tasks");
  next();
}

module.exports = { requireAuth, requireGuest };
