// backend/src/config/db.js
const { Pool } = require('pg');
require('dotenv').config(); // Loads the variables from your .env file

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
});

// A quick test to make sure it connects when the server starts
pool.connect((err, client, release) => {
    if (err) {
        return console.error('Error acquiring client', err.stack);
    }
    console.log('Successfully connected to the MaziwaFarm PostgreSQL database!');
    release();
});

module.exports = pool;