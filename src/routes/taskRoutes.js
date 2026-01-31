
const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate, taskSchema } = require('../middleware/validate');

// Authenticate is required for creating and listing checking own tasks
router.post('/', authenticate, validate(taskSchema), taskController.createTask);
router.get('/', authenticate, taskController.getTasks);

// Get by ID is public as per "Anyone can read tasks" requirement (interpreted as specific tasks)
router.get('/:id', taskController.getTaskById);

// Update/Delete requires auth (and further ownership check in controller)
router.patch('/:id', authenticate, taskController.updateTask);
router.delete('/:id', authenticate, taskController.deleteTask);

module.exports = router;
