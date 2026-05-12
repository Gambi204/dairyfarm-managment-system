const db = require('../config/db');

// ==========================================
// EXISTING ENDPOINTS
// ==========================================

// @desc    Log a new milk collection (Single record)
// @route   POST /api/milk
const addMilkRecord = async (req, res) => {
    const { cow_id, worker_id, session, yield_liters } = req.body;

    try {
        const newRecord = await db.query(
            `INSERT INTO milk_records (cow_id, recorded_by, session, yield_liters) 
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [cow_id, worker_id, session, yield_liters]
        );
        res.status(201).json(newRecord.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while saving milk record' });
    }
};

// @desc    Get milk production for the last 7 days (for the Bar Chart)
// @route   GET /api/milk/weekly
const getWeeklyMilk = async (req, res) => {
    try {
        // This query groups yields by day and session, perfect for your BarChart component
        const result = await db.query(`
            SELECT 
                TO_CHAR(record_date, 'Dy') as day,
                SUM(CASE WHEN session = 'AM' THEN yield_liters ELSE 0 END) as am,
                SUM(CASE WHEN session = 'PM' THEN yield_liters ELSE 0 END) as pm
            FROM milk_records
            WHERE record_date >= CURRENT_DATE - INTERVAL '6 days'
            GROUP BY record_date
            ORDER BY record_date ASC;
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching weekly data' });
    }
};

// ==========================================
// NEW FARM WORKER ENDPOINTS
// ==========================================

// @desc    Get today's milk records
// @route   GET /api/milk/today
const getTodayMilk = async (req, res) => {
    try {
        // Fetch records only for the current date so the table populates with today's AM/PM entries
        const result = await db.query(`
            SELECT cow_id, session, yield_liters 
            FROM milk_records 
            WHERE record_date = CURRENT_DATE
        `);
        res.status(200).json(result.rows);
    } catch (err) {
        console.error("Error fetching today's milk:", err.message);
        res.status(500).json({ error: 'Server error fetching milk records' });
    }
};

// @desc    Save or Update an array of milk records for today
// @route   POST /api/milk/today
const saveTodayMilk = async (req, res) => {
    const { records, user_id } = req.body; 

    try {
        // Loop through the array of records sent from the React frontend
        for (let record of records) {
            // 1. Check if a record already exists for this exact cow, today, and this session (AM/PM)
            const existing = await db.query(
                `SELECT id FROM milk_records WHERE cow_id = $1 AND record_date = CURRENT_DATE AND session = $2`,
                [record.cow_id, record.session]
            );

            if (existing.rows.length > 0) {
                // If it exists, UPDATE the yield and who recorded it
                await db.query(
                    `UPDATE milk_records SET yield_liters = $1, recorded_by = $2 WHERE id = $3`,
                    [record.yield, user_id, existing.rows[0].id]
                );
            } else {
                // If it doesn't exist, INSERT a brand new row
                await db.query(
                    `INSERT INTO milk_records (cow_id, recorded_by, session, yield_liters) VALUES ($1, $2, $3, $4)`,
                    [record.cow_id, user_id, record.session, record.yield]
                );
            }
        }
        res.status(200).json({ message: 'Milk records saved successfully!' });
    } catch (err) {
        console.error("Error saving milk records:", err.message);
        res.status(500).json({ error: 'Server error saving milk records' });
    }
};
// --- ADD THIS TO milkController.js ---

// @desc    Get aggregated monthly milk stats (Last 12 months)
// @route   GET /api/milk/monthly-stats
const getMonthlyMilkStats = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                TO_CHAR(DATE_TRUNC('month', record_date), 'FMMonth YYYY') as month_label,
                DATE_TRUNC('month', record_date) as sort_date,
                SUM(yield_liters) as total_yield,
                COUNT(DISTINCT record_date) as days_recorded
            FROM milk_records
            GROUP BY DATE_TRUNC('month', record_date)
            ORDER BY sort_date DESC
            LIMIT 12
        `);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching monthly milk stats' });
    }
};

// DON'T FORGET TO EXPORT IT AT THE BOTTOM:
// module.exports = { addMilkRecord, getWeeklyMilk, getTodayMilk, saveTodayMilk, getMonthlyMilkStats };

// Export all functions
module.exports = { 
    addMilkRecord, 
    getWeeklyMilk, 
    getTodayMilk, 
    saveTodayMilk,
    getMonthlyMilkStats
};