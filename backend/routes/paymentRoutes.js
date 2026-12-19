const express = require('express');

const {
    getPayments,
    getPaymentById,
    createPayment,
    updatePaymentStatus,
    reconcilePayment
} = require('../controllers/paymentController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin', 'customer'));

router.get('/', getPayments);

router.get('/:id', getPaymentById);

router.post('/', createPayment);

router.put(
    '/:id/status',
    authorize('admin'),
    updatePaymentStatus
);

router.put(
    '/:id/reconcile',
    authorize('admin'),
    reconcilePayment
);

module.exports = router;