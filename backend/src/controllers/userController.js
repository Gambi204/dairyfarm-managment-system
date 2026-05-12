const db = require('../config/db');

// @desc    Get all users (excluding sensitive password data)
// @route   GET /api/users
const getUsers = async (req, res) => {
    try {
        // Explicitly selecting columns to ensure password_hashes never leak to the frontend
        const result = await db.query(`
            SELECT id, name, role, email, status, last_login 
            FROM users 
            ORDER BY id ASC
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching users' });
    }
};

// @desc    Update a user's status (Active/Inactive)
// @route   PATCH /api/users/:id/status
const updateUserStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
        // Update the status in the database
        const result = await db.query(
            'UPDATE users SET status = $1 WHERE id = $2 RETURNING id, status',
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ message: `User status updated to ${status}` });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while updating status' });
    }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
const deleteUser = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while deleting user' });
    }
};

module.exports = { getUsers, updateUserStatus, deleteUser };