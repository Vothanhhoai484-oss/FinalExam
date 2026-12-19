const express = require('express');

const {
    createOrder,
    getOrders,
    getMyOrders,
    getOrderById,
    updateOrder,
    cancelOrder,
    confirmOrder,
    updateStatus,
    confirmReceived
} = require('../controllers/orderController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getOrders);

router.get(
    '/my',
    authorize('customer'),
    getMyOrders
);

router.get('/:id', getOrderById);

router.post(
    '/',
    authorize('customer'),
    createOrder
);

router.put(
    '/:id',
    authorize('admin', 'customer'),
    updateOrder
);

router.delete(
    '/:id',
    authorize('admin', 'customer'),
    cancelOrder
);

router.put(
    '/:id/confirm',
    authorize('admin'),
    confirmOrder
);

router.put(
    '/:id/status',
    authorize('admin', 'staff'),
    updateStatus
);

router.put(
    '/:id/received',
    authorize('customer'),
    confirmReceived
);

module.exports = router;