const db = require('../config/db');

// @desc    Get system alerts (Sick cows, Overdue vaccines)
// @route   GET /api/alerts
const getAlerts = async (req, res) => {
    try {
        const alerts = [];

        // 1. Check for Overdue or Due Soon Vaccinations
        const vacRes = await db.query("SELECT * FROM vaccinations WHERE status IN ('Overdue', 'Due Soon')");
        vacRes.rows.forEach(v => {
            alerts.push({
                id: `vac-${v.id}`,
                icon: '💉',
                color: v.status === 'Overdue' ? 'red' : 'amber',
                title: `Vaccine ${v.status} — ${v.cow_id}`,
                desc: `${v.vaccine} · Due: ${new Date(v.due_date).toLocaleDateString('en-GB')}`,
                badge: v.status
            });
        });

        // 2. Check for Sick Cows
        const cowRes = await db.query("SELECT * FROM cows WHERE status = 'In Treatment'");
        cowRes.rows.forEach(c => {
            alerts.push({
                id: `cow-${c.id}`,
                icon: '🐄',
                color: 'red',
                title: `${c.id} — ${c.name}`,
                desc: c.notes || 'Currently in treatment',
                badge: 'Critical'
            });
        });

        res.json(alerts);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error fetching alerts' });
    }
};

module.exports = { getAlerts };