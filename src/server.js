
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { connectToDatabase } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Security Middleware
app.use(helmet()); // Secure Headers
app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public'));

// Rate Limiting for Auth routes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many login attempts from this IP, please try again after 15 minutes'
});
app.use('/auth', authLimiter);

// Routes
// We must wait for DB connection before listening
connectToDatabase()
    .then(() => {
        app.use('/auth', authRoutes);
        app.use('/tasks', taskRoutes);

        app.get('/', (req, res) => {
            res.json({ message: 'Secure Task Management API is running' });
        });

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error('Failed to connect to database', err);
        process.exit(1);
    });
