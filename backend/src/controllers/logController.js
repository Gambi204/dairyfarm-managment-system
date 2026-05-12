const db = require('../config/db');

// --- 1. UTILITY FUNCTION (To be used internally by your other controllers) ---
// Example usage in authController: await logActivity(newUser.id, 'User Registration', `Registered new user: ${email}`);
const logActivity = async (userId, action, details) => {
    try {
        await db.query(
            'INSERT INTO system_logs (user_id, action, details) VALUES ($1, $2, $3)',
            [userId, action, details]
        );
    } catch (err) {
        console.error("Failed to write to system logs:", err.message);
    }
};

// --- 2. GET LOGS (For the Admin Panel frontend) ---
// @desc    Get system logs with user names
// @route   GET /api/logs
const getLogs = async (req, res) => {
    try {
        // We use a LEFT JOIN to get the name of the user who performed the action
        const query = `
            SELECT l.id, l.action, l.details, l.created_at, u.name as user_name 
            FROM system_logs l
            LEFT JOIN users u ON l.user_id = u.id
            ORDER BY l.created_at DESC
            LIMIT 200 -- Keep it reasonable for the frontend
        `;
        const result = await db.query(query);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while fetching logs' });
    }
};

module.exports = { logActivity, getLogs };