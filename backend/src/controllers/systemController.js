const db = require('../config/db');
const os = require('os'); // Node.js built-in module for OS metrics

const getSystemStats = async (req, res) => {
    try {
        // 1. Get Database Size
        // pg_size_pretty() is a native Postgres function that automatically converts bytes to MB/GB!
        // current_database() gets the name of the DB you are currently connected to.
        const dbQuery = await db.query('SELECT pg_size_pretty(pg_database_size(current_database())) AS size');
        const dbSize = dbQuery.rows[0].size;

        // 2. Calculate System Health (Based on Available RAM)
        const totalMemory = os.totalmem();
        const freeMemory = os.freemem();
        const usedMemory = totalMemory - freeMemory;
        
        // Calculate the percentage of memory currently free (Health)
        const memoryFreePercent = (freeMemory / totalMemory) * 100;
        
        // Format to 1 decimal place (e.g., "84.5%")
        const healthPercent = memoryFreePercent.toFixed(1);

        res.status(200).json({
            dbSize: dbSize,
            systemHealth: `${healthPercent}%`
        });

    } catch (error) {
        console.error('Error fetching system stats:', error);
        res.status(500).json({ error: 'Failed to fetch system statistics' });
    }
};

module.exports = { getSystemStats };