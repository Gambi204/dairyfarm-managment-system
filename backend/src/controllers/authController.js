const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// 1. IMPORT THE LOG HELPER
const { logActivity } = require('./logController');

// @desc    Register a new user
// @route   POST /api/auth/register
const register = async (req, res) => {
    const { name, role, email, password } = req.body;

    try {
        // 1. Check if user already exists
        const userExists = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists with that email' });
        }

        // 2. Hash the password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // 3. Insert into database
        const newUser = await db.query(
            `INSERT INTO users (name, role, email, password_hash) 
             VALUES ($1, $2, $3, $4) RETURNING id, name, role, email`,
            [name, role, email, passwordHash]
        );

        // --- SYSTEM LOG: User Registration ---
        await logActivity(
            newUser.rows[0].id, 
            'User Registration', 
            `Registered new user: ${name} (${role})`
        );

        res.status(201).json({ message: 'User registered successfully', user: newUser.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error during registration' });
    }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = result.rows[0];

        // 🚫 Block inactive accounts
        if (user.status === 'Inactive') {
            return res.status(403).json({ message: 'Account is inactive. Please contact support.' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate a 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Set expiration to 10 minutes from now
        const expires = new Date();
        expires.setMinutes(expires.getMinutes() + 10);

        // Save OTP to database
        await db.query(
            'UPDATE users SET otp_code = $1, otp_expires = $2 WHERE id = $3',
            [otp, expires, user.id]
        );

        // --- EMAIL SENDING LOGIC ---
        /*
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        });
        await transporter.sendMail({
            from: '"MaziwaFarm Security" <security@maziwafarm.co.ke>',
            to: email,
            subject: 'Your Login OTP',
            text: `Your MaziwaFarm login code is: ${otp}. It expires in 10 minutes.`
        });
        */

        // For local development, log OTP to terminal
        console.log(`\n=========================================`);
        console.log(`🔐 DEVELOPMENT OTP FOR ${email}: ${otp}`);
        console.log(`=========================================\n`);

        // --- SYSTEM LOG: OTP Requested ---
        await logActivity(
            user.id, 
            'Login Initiated', 
            `User requested OTP for login`
        );

        // Tell the frontend to show the OTP screen
        res.json({ message: 'OTP sent successfully', step: 'otp_required', email: user.email });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error during login' });
    }
};


// @desc    Verify OTP and issue JWT Token
// @route   POST /api/auth/verify-otp
const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;

    try {
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

        const user = result.rows[0];

        // Check if OTP matches and hasn't expired
        if (user.otp_code !== otp) {
            // --- SYSTEM LOG: Failed Login Attempt ---
            await logActivity(user.id, 'Failed Login', 'Invalid OTP entered');
            return res.status(401).json({ message: 'Invalid OTP code' });
        }
        
        if (new Date() > new Date(user.otp_expires)) {
            return res.status(401).json({ message: 'OTP has expired. Please log in again.' });
        }

        // OTP is valid! Clear it from the database so it can't be reused
        await db.query('UPDATE users SET otp_code = NULL, otp_expires = NULL, last_login = CURRENT_TIMESTAMP WHERE id = $1', [user.id]);

        // Generate the real JWT Token
        const token = jwt.sign(
            { id: user.id, role: user.role, name: user.name }, 
            process.env.JWT_SECRET, 
            { expiresIn: '12h' }
        );

        // --- SYSTEM LOG: Successful Login ---
        await logActivity(
            user.id, 
            'Successful Login', 
            `User verified OTP and logged into the system`
        );

        res.json({
            token,
            user: { id: user.id, name: user.name, role: user.role, email: user.email }
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error during OTP verification' });
    }
};

// --- ADD THESE FUNCTIONS TO authController.js ---

// @desc    Initiate Password Reset (Sends OTP)
// @route   POST /api/auth/request-reset
const requestPasswordReset = async (req, res) => {
    const { email } = req.body;

    try {
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'No user found with that email address.' });
        }

        const user = result.rows[0];

        // Generate a 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date();
        expires.setMinutes(expires.getMinutes() + 10);

        // Save OTP to database
        await db.query(
            'UPDATE users SET otp_code = $1, otp_expires = $2 WHERE id = $3',
            [otp, expires, user.id]
        );

        // For local development, log OTP to terminal
        console.log(`\n=========================================`);
        console.log(`🔄 PASSWORD RESET OTP FOR ${email}: ${otp}`);
        console.log(`=========================================\n`);

        // --- SYSTEM LOG: Password Reset Requested ---
        await logActivity(user.id, 'Password Reset Requested', 'User requested an OTP to reset their password');

        res.json({ message: 'OTP sent successfully. Please check your terminal.', step: 'reset_otp_required' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error during password reset request.' });
    }
};

// @desc    Verify OTP and Update Password
// @route   POST /api/auth/confirm-reset
const confirmPasswordReset = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    try {
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

        const user = result.rows[0];

        // Verify OTP
        if (user.otp_code !== otp) {
            await logActivity(user.id, 'Failed Password Reset', 'Invalid OTP entered during password reset');
            return res.status(401).json({ message: 'Invalid OTP code' });
        }
        
        if (new Date() > new Date(user.otp_expires)) {
            return res.status(401).json({ message: 'OTP has expired. Please request a new one.' });
        }

        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        // Update password and clear OTP fields
        await db.query(
            'UPDATE users SET password_hash = $1, otp_code = NULL, otp_expires = NULL WHERE id = $2', 
            [passwordHash, user.id]
        );

        // --- SYSTEM LOG: Password Reset Successful ---
        await logActivity(user.id, 'Password Reset Successful', 'User successfully changed their password');

        res.json({ message: 'Password has been successfully reset. You can now log in.' });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error during password reset confirmation.' });
    }
};

module.exports = { register, login, verifyOTP, requestPasswordReset, confirmPasswordReset };