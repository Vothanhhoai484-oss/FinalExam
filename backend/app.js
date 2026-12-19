const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');
const mongoose = require('mongoose');

// API ROUTES
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const orderRoutes = require('./routes/orderRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const userRoutes = require('./routes/userRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const reportRoutes = require('./routes/reportRoutes');

// WEBSITE ROUTES
const webRoutes = require('./routes/webRoutes');
const manageRoutes = require('./routes/manageRoutes');

const {
    notFound,
    errorHandler
} = require('./middleware/errorMiddleware');

const app = express();

app.set('trust proxy', 1);

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

// MIDDLEWARE
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// TEMPLATE ENGINE
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// STATIC FILES
app.use(express.static(
    path.join(__dirname, 'public')
));

// TRANG CHU
app.get('/', (req, res) => {
    res.render('home');
});

// WEBSITE
app.use('/', webRoutes);

// GIAO DIEN QUAN LY
app.use('/manage', manageRoutes);

// KIEM TRA SERVER
app.get('/api/health', (req, res) => {
    const connected =
        mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        success: connected,
        message: 'CYBER WASH 2077 API',
        project: 'Laundry Management System',
        student: 'Võ Thanh Hoài',
        studentId: 'CDCNTT18A14',
        version: '1.0.0',
        database: connected
            ? 'Connected'
            : 'Disconnected',
        timestamp: new Date()
    });
});

// REST API
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);

// XU LY LOI
app.use(notFound);
app.use(errorHandler);

module.exports = app;