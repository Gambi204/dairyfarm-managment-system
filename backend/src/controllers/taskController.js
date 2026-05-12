const db = require('../config/db');

// @desc    Get all tasks for TODAY (Filtered by worker if provided)
// @route   GET /api/tasks
const getTasks = async (req, res) => {
    const { worker_id } = req.query;

    try {
        // We added WHERE t.scheduled_date = CURRENT_DATE to enforce the daily reset
        let query = `
            SELECT t.*, u.name as assignee_name 
            FROM tasks t
            LEFT JOIN users u ON t.assignee_id = u.id
            WHERE t.scheduled_date = CURRENT_DATE
        `;
        
        let params = [];

        // If a worker_id is provided, filter the tasks for that specific worker
        if (worker_id) {
            query += ` AND t.assignee_id = $1`; // Changed from WHERE to AND
            params.push(worker_id);
        }

        query += ` ORDER BY t.scheduled_time ASC`;

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching tasks' });
    }
};

// @desc    Toggle a task's completion status
// @route   PUT /api/tasks/:id/toggle
const toggleTaskStatus = async (req, res) => {
    const { id } = req.params;
    const { is_done } = req.body; // Expecting a boolean (true/false)

    try {
        const result = await db.query(
            'UPDATE tasks SET is_done = $1 WHERE id = $2 RETURNING *',
            [is_done, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error updating task' });
    }
};

// ==========================================
// NEW FARM MANAGER ENDPOINTS
// ==========================================

// @desc    Get tasks assigned to a specific worker
// @route   GET /api/tasks/worker/:workerId
const getTasksByWorker = async (req, res) => {
    const { workerId } = req.params;
    try {
        const result = await db.query(
            'SELECT * FROM tasks WHERE assignee_id = $1 ORDER BY scheduled_date DESC, scheduled_time ASC',
            [workerId]
        );
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while fetching tasks' });
    }
};

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = async (req, res) => {
    const { title, assignee_id, scheduled_time, scheduled_date, priority, category } = req.body;
    try {
        const result = await db.query(
            `INSERT INTO tasks (title, assignee_id, scheduled_time, scheduled_date, priority, category) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [title, assignee_id, scheduled_time, scheduled_date, priority, category]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while creating task' });
    }
};

// @desc    Update a task (Title, Time, Date, Priority, Category)
// @route   PUT /api/tasks/:id
const updateTask = async (req, res) => {
    const { id } = req.params;
    const { title, scheduled_time, scheduled_date, priority, category } = req.body;
    try {
        const result = await db.query(
            `UPDATE tasks 
             SET title = $1, scheduled_time = $2, scheduled_date = $3, priority = $4, category = $5 
             WHERE id = $6 RETURNING *`,
            [title, scheduled_time, scheduled_date, priority, category, id]
        );
        
        if (result.rows.length === 0) return res.status(404).json({ message: 'Task not found' });
        res.status(200).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while updating task' });
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Task not found' });
        res.status(200).json({ message: 'Task deleted successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while deleting task' });
    }
};

// Export ALL functions
module.exports = { 
    getTasks, 
    toggleTaskStatus, 
    getTasksByWorker, 
    createTask, 
    updateTask, 
    deleteTask 
};