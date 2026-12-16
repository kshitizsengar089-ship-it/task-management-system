// Makes the logged-in user and flash messages available in every EJS view.
module.exports = function addViewLocals(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  res.locals.successMessages = req.flash("success");
  res.locals.errorMessages = req.flash("error");
  next();
};
