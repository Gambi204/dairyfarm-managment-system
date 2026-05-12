const db = require('../config/db');

// @desc    Get all active and past treatments
// @route   GET /api/health/treatments
const getTreatments = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT t.*, u.name as vet_name 
            FROM treatments t
            LEFT JOIN users u ON t.vet_id = u.id
            ORDER BY t.treatment_date DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching treatments' });
    }
};

// @desc    Get all vaccinations and their statuses
// @route   GET /api/health/vaccinations
const getVaccinations = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT v.*, u.name as vet_name 
            FROM vaccinations v
            LEFT JOIN users u ON v.vet_id = u.id
            ORDER BY v.due_date ASC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching vaccinations' });
    }
};

// @desc    Add a new treatment
// @route   POST /api/health/treatments
const addTreatment = async (req, res) => {
    const { cow_id, vet_id, condition, diagnosis, medication, treatment_date, status, notes } = req.body;
    // Generate a simple ID like 'T1234'
    const id = `T${Math.floor(Math.random() * 10000)}`; 
    
    try {
        const result = await db.query(
            `INSERT INTO treatments (id, cow_id, vet_id, condition, diagnosis, medication, treatment_date, status, notes)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [id, cow_id, vet_id, condition, diagnosis, medication, treatment_date, status, notes]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error adding treatment' });
    }
};

// @desc    Update an existing treatment
// @route   PUT /api/health/treatments/:id
const updateTreatment = async (req, res) => {
    const { id } = req.params;
    const { condition, diagnosis, medication, status, notes } = req.body;
    try {
        const result = await db.query(
            `UPDATE treatments SET condition=$1, diagnosis=$2, medication=$3, status=$4, notes=$5 WHERE id=$6 RETURNING *`,
            [condition, diagnosis, medication, status, notes, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error updating treatment' });
    }
};

// @desc    Add a new vaccination
// @route   POST /api/health/vaccinations
const addVaccination = async (req, res) => {
    const { cow_id, vet_id, vaccine, due_date, status } = req.body;
    const id = `V${Math.floor(Math.random() * 10000)}`;
    try {
        const result = await db.query(
            `INSERT INTO vaccinations (id, cow_id, vet_id, vaccine, due_date, status)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [id, cow_id, vet_id, vaccine, due_date, status]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error adding vaccination' });
    }
};

// @desc    Mark a vaccination as completed
// @route   PUT /api/health/vaccinations/:id/complete
const completeVaccination = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query(
            `UPDATE vaccinations SET status = 'Completed', administered_date = CURRENT_DATE WHERE id = $1 RETURNING *`,
            [id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error completing vaccination' });
    }
};

// Update your module.exports!
module.exports = { 
    getTreatments, getVaccinations, 
    addTreatment, updateTreatment, 
    addVaccination, completeVaccination 
};