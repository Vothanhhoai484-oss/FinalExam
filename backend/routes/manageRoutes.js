const express = require('express');

const { requireWebAuth } = require('../controllers/webController');
const { authorize } = require('../middleware/authMiddleware');

const services = require('../controllers/serviceController');
const orders = require('../controllers/orderController');
const schedules = require('../controllers/scheduleController');
const users = require('../controllers/userController');
const assignments = require('../controllers/assignmentController');
const payments = require('../controllers/paymentController');
const reviews = require('../controllers/reviewController');
const profile = require('../controllers/profileController');

const router = express.Router();

const admin = authorize('admin');
const customer = authorize('customer');
const staffAdmin = authorize('staff', 'admin');
const customerAdmin = authorize('customer', 'admin');

const permissions = {
    services: ['admin', 'staff', 'customer'],
    orders: ['admin', 'staff', 'customer'],
    schedules: ['admin', 'staff', 'customer'],
    staff: ['admin'],
    customers: ['admin'],
    assignments: ['admin', 'staff'],
    payments: ['admin', 'customer'],
    reviews: ['admin', 'customer'],
    profile: ['admin', 'staff', 'customer']
};

router.use(requireWebAuth);

// BAO VE CAC YEU CAU THAY DOI DU LIEU
router.use((req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }

    const expectedOrigin =
        req.protocol + '://' + req.get('host');

    if (
        req.get('origin') !== expectedOrigin ||
        req.get('sec-fetch-site') === 'cross-site'
    ) {
        return res.status(403).json({
            success: false,
            message: 'Yêu cầu không hợp lệ'
        });
    }

    next();
});

// GIAO DIEN QUAN LY
router.get('/page/:section', (req, res) => {
    const section = req.params.section;

    if (!Object.hasOwn(permissions, section)) {
        return res.status(404).send('Không tìm thấy trang');
    }

    if (!permissions[section].includes(req.user.role)) {
        return res.status(403).send('Bạn không có quyền truy cập');
    }

    res.render('manage/index', {
        user: req.user,
        section
    });
});

// DICH VU
router.get('/services', services.getServices);
router.get('/services/:id', services.getServiceById);
router.post('/services', admin, services.createService);
router.put('/services/:id', admin, services.updateService);
router.delete('/services/:id', admin, services.deleteService);

// DON HANG
router.get('/orders', orders.getOrders);
router.get('/orders/:id', orders.getOrderById);
router.post('/orders', customer, orders.createOrder);
router.put('/orders/:id', customerAdmin, orders.updateOrder);
router.delete('/orders/:id', customerAdmin, orders.cancelOrder);
router.put('/orders/:id/confirm', admin, orders.confirmOrder);
router.put('/orders/:id/status', staffAdmin, orders.updateStatus);
router.put('/orders/:id/received', customer, orders.confirmReceived);

// LICH NHAN TRA
router.get('/schedules', schedules.getSchedules);
router.post('/schedules', admin, schedules.createSchedule);
router.put('/schedules/:id', admin, schedules.updateSchedule);
router.delete('/schedules/:id', admin, schedules.cancelSchedule);

// NHAN VIEN VA KHACH HANG
router.get('/users', admin, users.getUsers);
router.post('/users', admin, users.createUser);
router.put('/users/:id', admin, users.updateUser);
router.delete('/users/:id', admin, users.deleteUser);

// PHAN CONG
router.get('/assignments', staffAdmin, assignments.getAssignments);
router.post('/assignments', admin, assignments.createAssignment);
router.put('/assignments/:id', staffAdmin, assignments.updateAssignment);
router.delete('/assignments/:id', admin, assignments.cancelAssignment);

// THANH TOAN
router.get('/payments', customerAdmin, payments.getPayments);
router.post('/payments', customerAdmin, payments.createPayment);
router.put('/payments/:id/status', admin, payments.updatePaymentStatus);
router.put('/payments/:id/reconcile', admin, payments.reconcilePayment);

// DANH GIA
router.get('/reviews', customerAdmin, reviews.getReviews);
router.post('/reviews', customer, reviews.createReview);
router.put('/reviews/:id', customer, reviews.updateReview);
router.delete('/reviews/:id', customerAdmin, reviews.deleteReview);

// HO SO
router.get('/profile', profile.getProfile);
router.put('/profile', profile.updateProfile);
router.put('/profile/password', profile.changePassword);

module.exports = router;