const db = require('../config/db');

// @desc    Get all stats for the Manager Dashboard
// @route   GET /api/dashboard/manager
const getManagerStats = async (req, res) => {
    try {
        // REMOVED the old finance query from this Promise array
        const [cowsRes, milkRes, sickRes, checkupRes] = await Promise.all([
            db.query('SELECT COUNT(*) FROM cows'),
            db.query('SELECT SUM(yield_liters) FROM milk_records WHERE record_date = CURRENT_DATE'),
            db.query("SELECT COUNT(*) FROM cows WHERE status = 'In Treatment'"),
            db.query("SELECT COUNT(*) FROM cows WHERE status = 'In Checkup'")
        ]);

        // Cleaned up the return object to only include animal/milk stats
        const stats = {
            totalCows: parseInt(cowsRes.rows[0].count) || 0,
            milkToday: parseFloat(milkRes.rows[0].sum) || 0,
            sickCows: parseInt(sickRes.rows[0].count) || 0,
            checkupCows: parseInt(checkupRes.rows[0].count) || 0
        };

        res.json(stats);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error loading dashboard' });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        // 1. TASKS DONE TODAY
        const tasksQuery = await db.query(`
            SELECT 
                COUNT(*) as total_tasks,
                SUM(CASE WHEN is_done = true THEN 1 ELSE 0 END) as completed_tasks
            FROM tasks WHERE scheduled_date = CURRENT_DATE
        `);
        const tasks = tasksQuery.rows[0];

        // 2. CURRENT VS PREVIOUS MONTH REVENUE
        const revenueQuery = await db.query(`
            SELECT 
                SUM(CASE WHEN DATE_TRUNC('month', transaction_date) = DATE_TRUNC('month', CURRENT_DATE) THEN amount ELSE 0 END) as current_month_revenue,
                SUM(CASE WHEN DATE_TRUNC('month', transaction_date) = DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month') THEN amount ELSE 0 END) as prev_month_revenue
            FROM finances WHERE transaction_type = 'income'
        `);
        
        const currentRev = parseFloat(revenueQuery.rows[0].current_month_revenue) || 0;
        const prevRev = parseFloat(revenueQuery.rows[0].prev_month_revenue) || 0;
        
        // Calculate percentage change
        let revenueChange = 0;
        if (prevRev > 0) {
            revenueChange = ((currentRev - prevRev) / prevRev) * 100;
        } else if (currentRev > 0) {
            revenueChange = 100; 
        }

        // 3. LAST 6 MONTHS FINANCE CHART DATA
        const chartQuery = await db.query(`
            SELECT 
                TO_CHAR(DATE_TRUNC('month', transaction_date), 'Mon') as month_name,
                DATE_TRUNC('month', transaction_date) as month_date,
                SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE 0 END) as income,
                SUM(CASE WHEN transaction_type = 'expense' THEN amount ELSE 0 END) as expenses
            FROM finances
            WHERE transaction_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '5 months')
            GROUP BY month_name, month_date
            ORDER BY month_date ASC
        `);

        res.json({
            tasks: {
                total: parseInt(tasks.total_tasks) || 0,
                completed: parseInt(tasks.completed_tasks) || 0
            },
            revenue: {
                current: currentRev,
                changePercentage: revenueChange.toFixed(1)
            },
            chartData: chartQuery.rows.map(row => ({
                month: row.month_name,
                income: parseFloat(row.income),
                expenses: parseFloat(row.expenses)
            }))
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching dashboard stats' });
    }
};

// Gets the total milk yield for the current month for the Reports calculator
const getMonthlyMilkTotal = async (req, res) => {
    try {
        const result = await db.query(`
            SELECT SUM(yield_liters) as total_liters 
            FROM milk_records 
            WHERE DATE_TRUNC('month', record_date) = DATE_TRUNC('month', CURRENT_DATE)
        `);
        res.json({ totalLiters: parseFloat(result.rows[0].total_liters) || 0 });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching milk total' });
    }
};

module.exports = { getDashboardStats, getMonthlyMilkTotal, getManagerStats };