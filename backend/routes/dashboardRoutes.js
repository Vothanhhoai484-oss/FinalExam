const express = require('express');

const {
    getDashboard,
    getRevenue,
    getServiceStats
} = require('../controllers/dashboardController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/', getDashboard);

router.get('/revenue', getRevenue);

router.get('/services', getServiceStats);

module.exports = router;