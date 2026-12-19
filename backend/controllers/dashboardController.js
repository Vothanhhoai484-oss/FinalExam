const Order = require('../models/Order');
const User = require('../models/User');
const Service = require('../models/Service');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const Schedule = require('../models/Schedule');
const Assignment = require('../models/Assignment');

// DASHBOARD TONG QUAN
exports.getDashboard = async (req, res, next) => {
    try {
        const [
            totalOrders,
            pendingOrders,
            processingOrders,
            completedOrders,
            cancelledOrders,
            totalCustomers,
            totalStaff,
            totalServices,
            totalSchedules,
            totalAssignments,
            paymentStats,
            reviewStats,
            recentOrders
        ] = await Promise.all([

            Order.countDocuments(),

            Order.countDocuments({
                status: 'pending'
            }),

            Order.countDocuments({
                status: {
                    $nin: [
                        'pending',
                        'completed',
                        'cancelled'
                    ]
                }
            }),

            Order.countDocuments({
                status: 'completed'
            }),

            Order.countDocuments({
                status: 'cancelled'
            }),

            User.countDocuments({
                role: 'customer',
                active: true
            }),

            User.countDocuments({
                role: 'staff',
                active: true
            }),

            Service.countDocuments({
                active: true
            }),

            Schedule.countDocuments({
                status: {
                    $in: ['pending', 'confirmed']
                }
            }),

            Assignment.countDocuments({
                status: {
                    $in: ['assigned', 'processing']
                }
            }),

            Payment.aggregate([
                {
                    $group: {
                        _id: null,

                        totalRevenue: {
                            $sum: {
                                $cond: [
                                    {
                                        $eq: ['$status', 'paid']
                                    },
                                    '$amount',
                                    0
                                ]
                            }
                        },

                        unpaidAmount: {
                            $sum: {
                                $cond: [
                                    {
                                        $eq: ['$status', 'unpaid']
                                    },
                                    '$amount',
                                    0
                                ]
                            }
                        },

                        reconciledAmount: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            {
                                                $eq: ['$status', 'paid']
                                            },
                                            {
                                                $eq: ['$reconciled', true]
                                            }
                                        ]
                                    },
                                    '$amount',
                                    0
                                ]
                            }
                        },

                        refundedAmount: {
                            $sum: {
                                $cond: [
                                    {
                                        $eq: ['$status', 'refunded']
                                    },
                                    '$amount',
                                    0
                                ]
                            }
                        }
                    }
                }
            ]),

            Review.aggregate([
                {
                    $group: {
                        _id: null,
                        averageRating: {
                            $avg: '$rating'
                        },
                        totalReviews: {
                            $sum: 1
                        }
                    }
                }
            ]),

            Order.find()
                .populate(
                    'customerId',
                    'fullname email phone'
                )
                .sort({ createdAt: -1 })
                .limit(5)
                .lean()
        ]);

        const finance = paymentStats[0] || {
            totalRevenue: 0,
            unpaidAmount: 0,
            reconciledAmount: 0,
            refundedAmount: 0
        };

        const reviews = reviewStats[0] || {
            averageRating: 0,
            totalReviews: 0
        };

        const completionRate = totalOrders
            ? Number(
                (
                    completedOrders /
                    totalOrders * 100
                ).toFixed(1)
            )
            : 0;

        res.status(200).json({
            success: true,
            data: {
                totalOrders,
                pendingOrders,
                processingOrders,
                completedOrders,
                cancelledOrders,

                totalCustomers,
                totalStaff,
                totalServices,
                totalSchedules,
                totalAssignments,

                totalRevenue: finance.totalRevenue,
                unpaidAmount: finance.unpaidAmount,
                reconciledAmount:
                    finance.reconciledAmount,
                refundedAmount:
                    finance.refundedAmount,

                averageRating: Number(
                    reviews.averageRating.toFixed(1)
                ),

                totalReviews: reviews.totalReviews,
                completionRate,
                recentOrders
            }
        });

    } catch (error) {
        next(error);
    }
};

// THONG KE DOANH THU
exports.getRevenue = async (req, res, next) => {
    try {
        const days = req.query.days === '30'
            ? 30
            : 7;

        const now = new Date();

        const today = new Intl.DateTimeFormat(
            'en-CA',
            {
                timeZone: 'Asia/Ho_Chi_Minh',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }
        ).format(now);

        const start = new Date(
            today + 'T00:00:00+07:00'
        );

        start.setTime(
            start.getTime() -
            (days - 1) * 86400000
        );

        const end = new Date(
            start.getTime() + days * 86400000
        );

        const revenue = await Payment.aggregate([
            {
                $match: {
                    status: 'paid',
                    paidAt: {
                        $gte: start,
                        $lt: end
                    }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$paidAt',
                            timezone: 'Asia/Ho_Chi_Minh'
                        }
                    },

                    revenue: {
                        $sum: '$amount'
                    },

                    transactions: {
                        $sum: 1
                    }
                }
            },
            {
                $sort: {
                    _id: 1
                }
            }
        ]);

        const data = [];

        for (let i = 0; i < days; i++) {
            const date = new Date(
                start.getTime() + i * 86400000
            );

            const key = new Intl.DateTimeFormat(
                'en-CA',
                {
                    timeZone: 'Asia/Ho_Chi_Minh',
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit'
                }
            ).format(date);

            const found = revenue.find(
                item => item._id === key
            );

            data.push({
                date: key,
                revenue: found?.revenue || 0,
                transactions: found?.transactions || 0
            });
        }

        const totalRevenue = data.reduce(
            (sum, item) => sum + item.revenue,
            0
        );

        res.status(200).json({
            success: true,
            days,
            totalRevenue,
            data
        });

    } catch (error) {
        next(error);
    }
};

// THONG KE DICH VU PHO BIEN
exports.getServiceStats = async (req, res, next) => {
    try {
        const services = await Order.aggregate([
            {
                $match: {
                    status: 'completed'
                }
            },

            {
                $unwind: '$items'
            },

            {
                $group: {
                    _id: '$items.serviceId',

                    serviceName: {
                        $first: '$items.serviceName'
                    },

                    totalQuantity: {
                        $sum: '$items.quantity'
                    },

                    totalOrders: {
                        $addToSet: '$_id'
                    },

                    totalAmount: {
                        $sum: '$items.subtotal'
                    }
                }
            },

            {
                $project: {
                    serviceName: 1,
                    totalQuantity: 1,
                    totalAmount: 1,
                    totalOrders: {
                        $size: '$totalOrders'
                    }
                }
            },

            {
                $sort: {
                    totalOrders: -1,
                    totalAmount: -1
                }
            },

            {
                $limit: 10
            }
        ]);

        res.status(200).json({
            success: true,
            count: services.length,
            data: services
        });

    } catch (error) {
        next(error);
    }
};