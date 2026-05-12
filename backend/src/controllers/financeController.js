const db = require('../config/db');

// @desc    Get income vs expenses for the last 6 months
// @route   GET /api/finances/summary
const getFinanceSummary = async (req, res) => {
    try {
        // REWRITTEN: Grouping by month and aggregating 'amount' based on 'transaction_type'
        const result = await db.query(`
            SELECT 
                TO_CHAR(DATE_TRUNC('month', transaction_date), 'Mon') as month,
                SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE 0 END) as income,
                SUM(CASE WHEN transaction_type = 'expense' THEN amount ELSE 0 END) as expenses
            FROM finances
            WHERE transaction_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months')
            GROUP BY DATE_TRUNC('month', transaction_date)
            ORDER BY DATE_TRUNC('month', transaction_date) ASC
        `);
        
        // Map over the results to ensure they are properly formatted as numbers for the frontend
        const formattedRows = result.rows.map(row => ({
            month: row.month,
            income: parseFloat(row.income) || 0,
            expenses: parseFloat(row.expenses) || 0
        }));

        // No need to reverse it anymore, the SQL ORDER BY ASC handles the chronological sorting natively!
        res.json(formattedRows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching finances' });
    }
};

// --- NEW: Save Interactive Report to Ledger ---
// @route   POST /api/finances/save-report
const saveFinancialReport = async (req, res) => {
    const { transactions } = req.body;

    try {
        // We use a SQL TRANSACTION (BEGIN/COMMIT). 
        // This ensures that if one item fails to save, it rolls back and doesn't save a partial report.
        await db.query('BEGIN');

        for (let tx of transactions) {
            // Only save categories that actually have a monetary value greater than 0
            if (tx.amount > 0) {
                await db.query(
                    `INSERT INTO finances (category, transaction_type, amount) VALUES ($1, $2, $3)`,
                    [tx.category, tx.type, tx.amount]
                );
            }
        }

        await db.query('COMMIT');
        res.status(201).json({ message: 'Financial report securely saved to the ledger.' });
    } catch (err) {
        await db.query('ROLLBACK');
        console.error(err.message);
        res.status(500).json({ error: 'Server error while saving financial report.' });
    }
};

module.exports = { getFinanceSummary, saveFinancialReport };