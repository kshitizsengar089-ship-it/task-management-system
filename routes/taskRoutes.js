const express = require("express");
const { body } = require("express-validator");
const taskController = require("../controllers/taskController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const taskValidation = [
  body("title").trim().isLength({ min: 1, max: 120 }).withMessage("Title must be 1–120 characters."),
  body("description").optional({ checkFalsy: true }).isLength({ max: 1000 }).withMessage("Description must be 1000 characters or fewer."),
  body("status").optional().isIn(["pending", "in-progress", "completed"]).withMessage("Choose a valid status.")
];

router.use(requireAuth);
router.get("/", taskController.listTasks);
router.get("/new", taskController.showNewTask);
router.post("/", taskValidation, taskController.createTask);
router.get("/:id/edit", taskController.showEditTask);
router.put("/:id", taskValidation, taskController.updateTask);
router.delete("/:id", taskController.deleteTask);

module.exports = router;
