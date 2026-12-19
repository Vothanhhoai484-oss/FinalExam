const express = require('express');
const { rateLimit } = require('express-rate-limit');

const {
    loginPage,
    webLogin,
    requireWebAuth,
    dashboardPage,
    logout
} = require('../controllers/webController');

const {
    getDashboard,
    getRevenue,
    getServiceStats
} = require('../controllers/dashboardController');

const {
    exportReport
} = require('../controllers/reportController');

const {
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

// GIOI HAN DANG NHAP
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: 'Quá nhiều lần đăng nhập. Vui lòng thử lại sau'
    }
});

// KIEM TRA NGUON YEU CAU
function sameOrigin(req, res, next) {
    const origin = req.get('origin');

    const expectedOrigin =
        req.protocol + '://' + req.get('host');

    if (
        origin !== expectedOrigin ||
        req.get('sec-fetch-site') === 'cross-site'
    ) {
        return res.status(403).json({
            success: false,
            message: 'Yêu cầu không hợp lệ'
        });
    }

    next();
}

// DANG NHAP
router.get('/login', loginPage);

router.post(
    '/web/login',
    sameOrigin,
    loginLimiter,
    webLogin
);

// DASHBOARD WEBSITE
router.get(
    '/dashboard',
    requireWebAuth,
    dashboardPage
);

// DU LIEU DASHBOARD ADMIN
router.get(
    '/web/dashboard/data',
    requireWebAuth,
    authorize('admin'),
    getDashboard
);

router.get(
    '/web/dashboard/revenue',
    requireWebAuth,
    authorize('admin'),
    getRevenue
);

router.get(
    '/web/dashboard/services',
    requireWebAuth,
    authorize('admin'),
    getServiceStats
);

// XUAT BAO CAO CSV
router.get(
    '/web/reports/export',
    requireWebAuth,
    authorize('admin'),
    exportReport
);

// DANG XUAT
router.post(
    '/logout',
    sameOrigin,
    logout
);

module.exports = router;