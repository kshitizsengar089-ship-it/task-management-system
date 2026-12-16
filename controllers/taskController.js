const { validationResult } = require("express-validator");
const Task = require("../models/Task");

async function listTasks(req, res) {
  const tasks = await Task.find({ user: req.session.user.id }).sort({ createdAt: -1 });
  res.render("tasks/index", { tasks });
}

function showNewTask(req, res) {
  res.render("tasks/new", { errors: [], formData: {} });
}

async function createTask(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("tasks/new", {
      errors: errors.array(),
      formData: req.body
    });
  }

  await Task.create({
    title: req.body.title,
    description: req.body.description || "",
    status: req.body.status || "pending",
    user: req.session.user.id
  });

  req.flash("success", "Task created.");
  res.redirect("/tasks");
}

async function showEditTask(req, res) {
  // Include the user in the query: a user cannot open another user's task.
  const task = await Task.findOne({
    _id: req.params.id,
    user: req.session.user.id
  });

  if (!task) {
    req.flash("error", "Task not found.");
    return res.redirect("/tasks");
  }

  res.render("tasks/edit", { task, errors: [] });
}

async function updateTask(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const task = await Task.findOne({ _id: req.params.id, user: req.session.user.id });
    if (!task) {
      req.flash("error", "Task not found.");
      return res.redirect("/tasks");
    }
    return res.status(400).render("tasks/edit", { task: { ...task.toObject(), ...req.body }, errors: errors.array() });
  }

  const updatedTask = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.session.user.id },
    {
      title: req.body.title,
      description: req.body.description || "",
      status: req.body.status
    },
    { new: true, runValidators: true }
  );

  if (!updatedTask) {
    req.flash("error", "Task not found.");
    return res.redirect("/tasks");
  }

  req.flash("success", "Task updated.");
  res.redirect("/tasks");
}

async function deleteTask(req, res) {
  const deletedTask = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.session.user.id
  });

  if (!deletedTask) req.flash("error", "Task not found.");
  else req.flash("success", "Task deleted.");

  res.redirect("/tasks");
}

module.exports = {
  listTasks,
  showNewTask,
  createTask,
  showEditTask,
  updateTask,
  deleteTask
};
