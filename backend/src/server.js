// backend/src/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Import Routes
const cowRoutes = require('./routes/cowRoutes');
const milkRoutes = require('./routes/milkRoutes');             // NEW
const dashboardRoutes = require('./routes/dashboardRoutes');   // NEW
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const healthRoutes = require('./routes/healthRoutes');
const userRoutes = require('./routes/userRoutes');
const financeRoutes = require('./routes/financeRoutes');
const alertRoutes = require('./routes/alertRoutes');
const logRoutes = require('./routes/logRoutes');
const systemRoutes = require('./routes/systemRoutes');


// Use Routes
// This tells Express: "Any URL that starts with /api/cows should be handled by cowRoutes"
app.use('/api/cows', cowRoutes);
app.use('/api/milk', milkRoutes);               // NEW
app.use('/api/dashboard', dashboardRoutes);     // NEW
app.use('/api/auth', authRoutes);               // NEW
app.use('/api/tasks', taskRoutes);              // NEW
app.use('/api/health', healthRoutes);           // NEW
app.use('/api/users', userRoutes);              // NEW
app.use('/api/finances', financeRoutes);        // NEW
app.use('/api/alerts', alertRoutes);            // NEW
app.use('/api/logs', logRoutes);              // NEW
app.use('/api/system', systemRoutes);        // NEW

// A simple status route
app.get('/api/status', (req, res) => {
    res.json({ message: 'MaziwaFarm API is running smoothly!' });
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});