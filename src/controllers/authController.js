
const { getDb } = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/security');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        const db = getDb();
        const { username, password, role } = req.body;

        // Check availability
        const existingUser = await db.collection('users').findOne({ username });
        if (existingUser) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        const hashedPassword = await hashPassword(password);
        const result = await db.collection('users').insertOne({
            username,
            password: hashedPassword,
            role: role || 'user', // Default role
            createdAt: new Date()
        });

        res.status(201).json({ message: 'User registered successfully', userId: result.insertedId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.login = async (req, res) => {
    try {
        const db = getDb();
        const { username, password } = req.body;

        const user = await db.collection('users').findOne({ username });
        // Generic error message for security
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user._id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        // Set HttpOnly cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Secure in production
            maxAge: 3600000 // 1 hour
        });

        res.json({ message: 'Login successful' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.logout = (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
};

exports.getMe = (req, res) => {
    // removing sensitive info just in case
    const { password, ...userWithoutPassword } = req.user;
    res.json({ user: userWithoutPassword });
};
