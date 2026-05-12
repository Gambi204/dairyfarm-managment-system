const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

// Existing Routes (Used by Farm Worker interface)
router.get('/', taskController.getTasks);
router.put('/:id/toggle', taskController.toggleTaskStatus);

// New Routes (Used by Farm Manager interface)
router.get('/worker/:workerId', taskController.getTasksByWorker);
router.post('/', taskController.createTask);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;