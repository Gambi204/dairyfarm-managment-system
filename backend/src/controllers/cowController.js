// backend/src/controllers/cowController.js
const db = require('../config/db');

// @desc    Get all cows
// @route   GET /api/cows
const getAllCows = async (req, res) => {
    try {
        // We order by ID so your list is always predictable
        const result = await db.query('SELECT * FROM cows ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while fetching cows' });
    }
};

// @desc    Get a single cow by its ID
// @route   GET /api/cows/:id
const getCowById = async (req, res) => {
    const { id } = req.params; // Extracts the ID from the URL
    try {
        // The $1 is a security measure to prevent SQL injection attacks
        const result = await db.query('SELECT * FROM cows WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Cow not found in the database' });
        }
        
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while fetching cow details' });
    }
};

// @desc    Register a new cow
// @route   POST /api/cows
const addCow = async (req, res) => {
    const { id, name, breed, age, weight, calving_date, notes, health_score, status } = req.body;

    try {
        // Check if the Cow ID already exists
        const cowExists = await db.query('SELECT * FROM cows WHERE id = $1', [id]);
        if (cowExists.rows.length > 0) {
            return res.status(400).json({ message: 'A cow with this ID already exists in the system.' });
        }

        const newCow = await db.query(
            `INSERT INTO cows (id, name, breed, age, weight, calving_date, notes, health_score, status) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [
                id, name, breed, 
                age || null, weight || null, calving_date || null, 
                notes || '', health_score || 100, status || 'Healthy'
            ]
        );
        res.status(201).json(newCow.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while registering cow' });
    }
};

// @desc    Update a cow's health score, status, and notes (Vet Role)
// @route   PUT /api/cows/:id/health
const updateCowHealth = async (req, res) => {
    const { id } = req.params;
    const { health_score, status, notes } = req.body; // Added 'notes' here

    try {
        const result = await db.query(
            'UPDATE cows SET health_score = $1, status = $2, notes = $3 WHERE id = $4 RETURNING *',
            [health_score, status, notes, id] // Passed 'notes' to the query
        );
        
        if (result.rows.length === 0) return res.status(404).json({ message: 'Cow not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while updating cow health' });
    }
};

// Update your module.exports to include the new functions
module.exports = {
    getAllCows,
    getCowById,
    addCow,
    updateCowHealth
};