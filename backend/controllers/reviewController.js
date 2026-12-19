const mongoose = require('mongoose');

const Review = require('../models/Review');
const Order = require('../models/Order');

const {
    businessError
} = require('../services/orderService');

// DANH SACH DANH GIA
exports.getReviews = async (req, res, next) => {
    try {
        const filter = {};

        if (req.user.role === 'customer') {
            filter.customerId = req.user._id;
        }

        if (req.query.rating !== undefined) {
            const rating = Number(req.query.rating);

            if (
                !Number.isInteger(rating) ||
                rating < 1 ||
                rating > 5
            ) {
                throw businessError(
                    'Điểm đánh giá không hợp lệ'
                );
            }

            filter.rating = rating;
        }

        const reviews = await Review.find(filter)
            .populate(
                'customerId',
                'fullname'
            )
            .populate(
                'orderId',
                'orderCode status totalAmount'
            )
            .sort({ createdAt: -1 });

        const totalRating = reviews.reduce(
            (sum, review) => sum + review.rating,
            0
        );

        const averageRating = reviews.length
            ? Number(
                (totalRating / reviews.length).toFixed(1)
            )
            : 0;

        const ratingStats = {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0
        };

        reviews.forEach(review => {
            ratingStats[review.rating]++;
        });

        res.status(200).json({
            success: true,
            count: reviews.length,
            averageRating,
            ratingStats,
            data: reviews
        });

    } catch (error) {
        next(error);
    }
};

// THEM DANH GIA
exports.createReview = async (req, res, next) => {
    try {
        const {
            orderId,
            rating,
            comment = ''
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
            typeof rating !== 'number' ||
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5
        ) {
            throw businessError(
                'Vui lòng đánh giá từ 1 đến 5 sao'
            );
        }

        if (
            typeof comment !== 'string' ||
            comment.length > 1000
        ) {
            throw businessError(
                'Nội dung đánh giá không hợp lệ'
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
            order.customerId.toString() !==
            req.user._id.toString()
        ) {
            throw businessError(
                'Bạn không có quyền đánh giá đơn hàng này',
                403
            );
        }

        if (order.status !== 'completed') {
            throw businessError(
                'Chỉ được đánh giá đơn hàng đã hoàn thành',
                409
            );
        }

        const existing = await Review.findOne({
            orderId: order._id
        });

        if (existing) {
            throw businessError(
                'Đơn hàng đã được đánh giá',
                409
            );
        }

        const review = await Review.create({
            orderId: order._id,
            customerId: req.user._id,
            rating,
            comment: comment.trim()
        });

        res.status(201).json({
            success: true,
            message: 'Cảm ơn bạn đã đánh giá dịch vụ',
            data: review
        });

    } catch (error) {
        next(error);
    }
};

// CAP NHAT DANH GIA
exports.updateReview = async (req, res, next) => {
    try {
        const review = await Review.findById(
            req.params.id
        );

        if (!review) {
            throw businessError(
                'Không tìm thấy đánh giá',
                404
            );
        }

        if (
            review.customerId.toString() !==
            req.user._id.toString()
        ) {
            throw businessError(
                'Bạn không có quyền sửa đánh giá này',
                403
            );
        }

        const { rating, comment } = req.body;

        if (rating !== undefined) {
            if (
                typeof rating !== 'number' ||
                !Number.isInteger(rating) ||
                rating < 1 ||
                rating > 5
            ) {
                throw businessError(
                    'Điểm đánh giá phải từ 1 đến 5 sao'
                );
            }

            review.rating = rating;
        }

        if (comment !== undefined) {
            if (
                typeof comment !== 'string' ||
                comment.length > 1000
            ) {
                throw businessError(
                    'Nội dung đánh giá không hợp lệ'
                );
            }

            review.comment = comment.trim();
        }

        await review.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật đánh giá thành công',
            data: review
        });

    } catch (error) {
        next(error);
    }
};

// XOA DANH GIA
exports.deleteReview = async (req, res, next) => {
    try {
        const review = await Review.findById(
            req.params.id
        );

        if (!review) {
            throw businessError(
                'Không tìm thấy đánh giá',
                404
            );
        }

        if (
            req.user.role !== 'admin' &&
            review.customerId.toString() !==
            req.user._id.toString()
        ) {
            throw businessError(
                'Bạn không có quyền xóa đánh giá này',
                403
            );
        }

        await review.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Xóa đánh giá thành công'
        });

    } catch (error) {
        next(error);
    }
};