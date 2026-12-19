const mongoose = require('mongoose');

const Payment = require('../models/Payment');
const Order = require('../models/Order');

const {
    businessError
} = require('../services/orderService');

// DANH SACH THANH TOAN
exports.getPayments = async (req, res, next) => {
    try {
        const filter = {};

        if (req.user.role === 'customer') {
            filter.customerId = req.user._id;
        }

        const {
            status,
            method,
            reconciled
        } = req.query;

        if (
            ['unpaid', 'paid', 'refunded']
                .includes(status)
        ) {
            filter.status = status;
        }

        if (
            ['cash', 'transfer_simulated']
                .includes(method)
        ) {
            filter.method = method;
        }

        if (reconciled === 'true') {
            filter.reconciled = true;
        }

        if (reconciled === 'false') {
            filter.reconciled = false;
        }

        const payments = await Payment.find(filter)
            .populate(
                'orderId',
                'orderCode status totalAmount'
            )
            .populate(
                'customerId',
                'fullname email phone'
            )
            .populate(
                'reconciledBy',
                'fullname'
            )
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: payments.length,
            data: payments
        });

    } catch (error) {
        next(error);
    }
};

// CHI TIET THANH TOAN
exports.getPaymentById = async (req, res, next) => {
    try {
        const filter = {
            _id: req.params.id
        };

        if (req.user.role === 'customer') {
            filter.customerId = req.user._id;
        }

        const payment = await Payment.findOne(filter)
            .populate('orderId')
            .populate(
                'customerId',
                'fullname email phone'
            )
            .populate(
                'reconciledBy',
                'fullname'
            );

        if (!payment) {
            throw businessError(
                'Không tìm thấy thông tin thanh toán',
                404
            );
        }

        res.status(200).json({
            success: true,
            data: payment
        });

    } catch (error) {
        next(error);
    }
};

// TAO THANH TOAN
exports.createPayment = async (req, res, next) => {
    try {
        const {
            orderId,
            method = 'cash'
        } = req.body;

        if (
            typeof orderId !== 'string' ||
            !mongoose.isValidObjectId(orderId)
        ) {
            throw businessError(
                'ID đơn hàng không hợp lệ'
            );
        }

        if (
            !['cash', 'transfer_simulated']
                .includes(method)
        ) {
            throw businessError(
                'Phương thức thanh toán không hợp lệ'
            );
        }

        const order = await Order.findById(orderId);

        if (!order) {
            throw businessError(
                'Không tìm thấy đơn hàng',
                404
            );
        }

        if (
            req.user.role === 'customer' &&
            order.customerId.toString() !==
                req.user._id.toString()
        ) {
            throw businessError(
                'Bạn không có quyền thanh toán đơn này',
                403
            );
        }

        if (
            !['delivered', 'completed']
                .includes(order.status)
        ) {
            throw businessError(
                'Đơn hàng chưa đủ điều kiện thanh toán',
                409
            );
        }

        const existing = await Payment.findOne({
            orderId: order._id
        });

        if (existing) {
            throw businessError(
                'Đơn hàng đã có thông tin thanh toán',
                409
            );
        }

        const payment = await Payment.create({
            orderId: order._id,
            customerId: order.customerId,
            amount: order.totalAmount,
            method,
            status: 'unpaid',
            reconciled: false
        });

        res.status(201).json({
            success: true,
            message: 'Tạo thanh toán thành công',
            data: payment
        });

    } catch (error) {
        next(error);
    }
};

// CAP NHAT TRANG THAI THANH TOAN
exports.updatePaymentStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        if (!['paid', 'refunded'].includes(status)) {
            throw businessError(
                'Trạng thái thanh toán không hợp lệ'
            );
        }

        const payment = await Payment.findById(
            req.params.id
        );

        if (!payment) {
            throw businessError(
                'Không tìm thấy thanh toán',
                404
            );
        }

        if (payment.reconciled) {
            throw businessError(
                'Thanh toán đã đối soát',
                409
            );
        }

        const transitions = {
            unpaid: ['paid'],
            paid: ['refunded'],
            refunded: []
        };

        if (
            !transitions[payment.status]
                ?.includes(status)
        ) {
            throw businessError(
                'Không thể chuyển trạng thái thanh toán',
                409
            );
        }

        const updates = {
            status
        };

        if (status === 'paid') {
            updates.paidAt = new Date();
        }

        const updated = await Payment.findOneAndUpdate(
            {
                _id: payment._id,
                status: payment.status,
                reconciled: false
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            throw businessError(
                'Thông tin thanh toán đã thay đổi',
                409
            );
        }

        res.status(200).json({
            success: true,
            message: 'Cập nhật thanh toán thành công',
            data: updated
        });

    } catch (error) {
        next(error);
    }
};

// DOI SOAT THANH TOAN
exports.reconcilePayment = async (req, res, next) => {
    try {
        const payment = await Payment.findById(
            req.params.id
        );

        if (!payment) {
            throw businessError(
                'Không tìm thấy thanh toán',
                404
            );
        }

        if (payment.status !== 'paid') {
            throw businessError(
                'Chỉ đối soát đơn đã thanh toán',
                409
            );
        }

        if (payment.reconciled) {
            throw businessError(
                'Thanh toán đã được đối soát',
                409
            );
        }

        const order = await Order.findById(
            payment.orderId
        );

        if (!order || order.status !== 'completed') {
            throw businessError(
                'Đơn hàng chưa hoàn thành',
                409
            );
        }

        if (payment.amount !== order.totalAmount) {
            throw businessError(
                'Số tiền thanh toán không khớp',
                409
            );
        }

        const updated = await Payment.findOneAndUpdate(
            {
                _id: payment._id,
                status: 'paid',
                reconciled: false,
                amount: order.totalAmount
            },
            {
                $set: {
                    reconciled: true,
                    reconciledBy: req.user._id,
                    reconciledAt: new Date()
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            throw businessError(
                'Thanh toán đã được cập nhật',
                409
            );
        }

        res.status(200).json({
            success: true,
            message: 'Đối soát thành công',
            data: updated
        });

    } catch (error) {
        next(error);
    }
};