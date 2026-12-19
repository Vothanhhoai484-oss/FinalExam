const mongoose = require('mongoose');

const Order = require('../models/Order');
const Schedule = require('../models/Schedule');
const Assignment = require('../models/Assignment');

const {
    calculateOrder,
    generateOrderCode,
    validateContact,
    validatePickup,
    businessError
} = require('../services/orderService');

// KIEM TRA QUYEN TRUY CAP DON HANG
async function findAllowedOrder(req) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw businessError('ID đơn hàng không hợp lệ');
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
        throw businessError('Không tìm thấy đơn hàng', 404);
    }

    if (req.user.role === 'admin') {
        return order;
    }

    if (
        req.user.role === 'customer' &&
        order.customerId.toString() === req.user._id.toString()
    ) {
        return order;
    }

    if (req.user.role === 'staff') {
        const assigned = await Assignment.exists({
            orderId: order._id,
            staffId: req.user._id,
            status: { $ne: 'cancelled' }
        });

        if (assigned) return order;
    }

    throw businessError('Bạn không có quyền truy cập', 403);
}

// TAO DON HANG
exports.createOrder = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const {
            items,
            address,
            phone,
            pickupAt,
            note = ''
        } = req.body;

        validateContact(address, phone);

        const pickupDate = validatePickup(pickupAt);

        const calculated = await calculateOrder(items);

        if (typeof note !== 'string' || note.length > 1000) {
            throw businessError('Ghi chú không hợp lệ');
        }

        let order;

        await session.withTransaction(async () => {
            const result = await Order.create([{
                orderCode: generateOrderCode(),
                customerId: req.user._id,
                items: calculated.items,
                totalAmount: calculated.totalAmount,
                address: address.trim(),
                phone: phone.trim(),
                note,
                status: 'pending',
                statusHistory: [{
                    status: 'pending',
                    updatedBy: req.user._id
                }]
            }], { session });

            order = result[0];

            await Schedule.create([{
                orderId: order._id,
                type: 'pickup',
                scheduledAt: pickupDate,
                status: 'pending'
            }], { session });
        });

        res.status(201).json({
            success: true,
            message: 'Đặt dịch vụ thành công',
            data: order
        });

    } catch (error) {
        next(error);

    } finally {
        await session.endSession();
    }
};

// DANH SACH DON HANG
exports.getOrders = async (req, res, next) => {
    try {
        const filter = {};

        if (req.user.role === 'customer') {
            filter.customerId = req.user._id;
        }

        if (req.user.role === 'staff') {
            const ids = await Assignment.distinct(
                'orderId',
                {
                    staffId: req.user._id,
                    status: { $ne: 'cancelled' }
                }
            );

            filter._id = { $in: ids };
        }

        if (
            typeof req.query.status === 'string' &&
            req.query.status
        ) {
            filter.status = req.query.status;
        }

        if (
            typeof req.query.search === 'string' &&
            req.query.search.trim()
        ) {
            const keyword = req.query.search.trim()
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            filter.$or = [
                {
                    orderCode: {
                        $regex: keyword,
                        $options: 'i'
                    }
                },
                {
                    phone: {
                        $regex: keyword,
                        $options: 'i'
                    }
                },
                {
                    address: {
                        $regex: keyword,
                        $options: 'i'
                    }
                }
            ];
        }

        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 20)
        );

        const total = await Order.countDocuments(filter);

        const orders = await Order.find(filter)
            .populate('customerId', 'fullname email phone')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            count: orders.length,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            data: orders
        });

    } catch (error) {
        next(error);
    }
};

// DON HANG CA NHAN
exports.getMyOrders = async (req, res, next) => {
    return exports.getOrders(req, res, next);
};

// CHI TIET DON HANG
exports.getOrderById = async (req, res, next) => {
    try {
        const order = await findAllowedOrder(req);

        await order.populate(
            'customerId',
            'fullname email phone'
        );

        const schedules = await Schedule.find({
            orderId: order._id
        }).sort({ scheduledAt: 1 });

        res.status(200).json({
            success: true,
            data: order,
            schedules
        });

    } catch (error) {
        next(error);
    }
};

// CHINH SUA DON HANG
exports.updateOrder = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const order = await findAllowedOrder(req);

        if (order.status !== 'pending') {
            throw businessError(
                'Chỉ được sửa đơn đang chờ xác nhận',
                409
            );
        }

        const address = req.body.address ?? order.address;
        const phone = req.body.phone ?? order.phone;

        validateContact(address, phone);

        const updates = {
            address: address.trim(),
            phone: phone.trim()
        };

        if (req.body.note !== undefined) {
            if (
                typeof req.body.note !== 'string' ||
                req.body.note.length > 1000
            ) {
                throw businessError('Ghi chú không hợp lệ');
            }

            updates.note = req.body.note;
        }

        if (req.body.items !== undefined) {
            const result = await calculateOrder(req.body.items);

            updates.items = result.items;
            updates.totalAmount = result.totalAmount;
        }

        const pickupDate =
            req.body.pickupAt !== undefined
                ? validatePickup(req.body.pickupAt)
                : null;

        let updated;

        await session.withTransaction(async () => {
            updated = await Order.findOneAndUpdate(
                {
                    _id: order._id,
                    status: 'pending'
                },
                { $set: updates },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!updated) {
                throw businessError(
                    'Trạng thái đơn đã thay đổi',
                    409
                );
            }

            if (pickupDate) {
                await Schedule.findOneAndUpdate(
                    {
                        orderId: order._id,
                        type: 'pickup'
                    },
                    {
                        $set: {
                            scheduledAt: pickupDate,
                            status: 'pending'
                        }
                    },
                    {
                        upsert: true,
                        runValidators: true,
                        session
                    }
                );
            }
        });

        res.status(200).json({
            success: true,
            message: 'Cập nhật đơn hàng thành công',
            data: updated
        });

    } catch (error) {
        next(error);

    } finally {
        await session.endSession();
    }
};

// HUY DON HANG
exports.cancelOrder = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const order = await findAllowedOrder(req);

        if (order.status !== 'pending') {
            throw businessError(
                'Chỉ được hủy đơn đang chờ xác nhận',
                409
            );
        }

        await session.withTransaction(async () => {
            const updated = await Order.findOneAndUpdate(
                {
                    _id: order._id,
                    status: 'pending'
                },
                {
                    $set: {
                        status: 'cancelled'
                    },
                    $push: {
                        statusHistory: {
                            status: 'cancelled',
                            updatedBy: req.user._id
                        }
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updated) {
                throw businessError(
                    'Trạng thái đơn đã thay đổi',
                    409
                );
            }

            await Schedule.updateMany(
                {
                    orderId: order._id,
                    status: {
                        $in: ['pending', 'confirmed']
                    }
                },
                {
                    $set: {
                        status: 'cancelled'
                    }
                },
                { session }
            );

            await Assignment.updateMany(
                {
                    orderId: order._id,
                    status: {
                        $in: ['assigned', 'processing']
                    }
                },
                {
                    $set: {
                        status: 'cancelled'
                    }
                },
                { session }
            );
        });

        res.status(200).json({
            success: true,
            message: 'Đã hủy đơn hàng'
        });

    } catch (error) {
        next(error);

    } finally {
        await session.endSession();
    }
};

// XAC NHAN DON HANG
exports.confirmOrder = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const existingOrder = await findAllowedOrder(req);

        if (req.user.role !== 'admin') {
            throw businessError(
                'Bạn không có quyền xác nhận đơn hàng',
                403
            );
        }

        if (existingOrder.status !== 'pending') {
            throw businessError(
                'Đơn hàng không còn ở trạng thái chờ',
                409
            );
        }

        let order;

        await session.withTransaction(async () => {
            const pickup = await Schedule.findOne({
                orderId: existingOrder._id,
                type: 'pickup',
                status: 'pending',
                scheduledAt: {
                    $gt: new Date()
                }
            }).session(session);

            if (!pickup) {
                throw businessError(
                    'Không có lịch nhận đồ hợp lệ',
                    409
                );
            }

            order = await Order.findOneAndUpdate(
                {
                    _id: existingOrder._id,
                    status: 'pending'
                },
                {
                    $set: {
                        status: 'confirmed'
                    },
                    $push: {
                        statusHistory: {
                            status: 'confirmed',
                            updatedBy: req.user._id
                        }
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!order) {
                throw businessError(
                    'Không thể xác nhận đơn hàng',
                    409
                );
            }

            await Schedule.updateOne(
                { _id: pickup._id },
                {
                    $set: {
                        status: 'confirmed'
                    }
                },
                { session }
            );
        });

        res.status(200).json({
            success: true,
            message: 'Xác nhận đơn hàng thành công',
            data: order
        });

    } catch (error) {
        next(error);

    } finally {
        await session.endSession();
    }
};

// CAP NHAT TIEN DO DON HANG
exports.updateStatus = async (req, res, next) => {
    const session = await mongoose.startSession();

    try {
        const order = await findAllowedOrder(req);
        const { status } = req.body;

        if (!['admin', 'staff'].includes(req.user.role)) {
            throw businessError(
                'Bạn không có quyền cập nhật tiến độ',
                403
            );
        }

        const transitions = {
            confirmed: ['picked_up'],
            picked_up: ['washing'],
            washing: ['drying', 'ready'],
            drying: ['ironing', 'ready'],
            ironing: ['ready'],
            ready: ['delivering'],
            delivering: ['delivered']
        };

        const allowed = transitions[order.status] || [];

        if (!allowed.includes(status)) {
            throw businessError(
                'Không thể chuyển sang trạng thái này',
                409
            );
        }

        let taskType = 'processing';

        if (status === 'picked_up') {
            taskType = 'pickup';
        }

        if (
            ['delivering', 'delivered'].includes(status)
        ) {
            taskType = 'delivery';
        }

        let updated;

        await session.withTransaction(async () => {

            // KIEM TRA LICH NHAN DO
            if (status === 'picked_up') {
                const pickupSchedule = await Schedule.findOne({
                    orderId: order._id,
                    type: 'pickup',
                    status: 'confirmed'
                }).session(session);

                if (!pickupSchedule) {
                    throw businessError(
                        'Không có lịch nhận đồ hợp lệ',
                        409
                    );
                }
            }

            // KIEM TRA LICH TRA DO
            if (
                ['delivering', 'delivered'].includes(status)
            ) {
                const deliverySchedule = await Schedule.findOne({
                    orderId: order._id,
                    type: 'delivery',
                    status: 'confirmed'
                }).session(session);

                if (!deliverySchedule) {
                    throw businessError(
                        'Cần tạo lịch trả đồ trước khi giao hàng',
                        409
                    );
                }
            }

            // KIEM TRA PHAN CONG NHAN VIEN
            const assignmentFilter = {
                orderId: order._id,
                taskType,
                status: {
                    $in: ['assigned', 'processing']
                }
            };

            if (req.user.role === 'staff') {
                assignmentFilter.staffId = req.user._id;

                const assignment = await Assignment.findOne(
                    assignmentFilter
                ).session(session);

                if (!assignment) {
                    throw businessError(
                        'Bạn chưa được phân công công việc này',
                        403
                    );
                }
            }

            // CAP NHAT TRANG THAI DON HANG
            updated = await Order.findOneAndUpdate(
                {
                    _id: order._id,
                    status: order.status
                },
                {
                    $set: {
                        status
                    },
                    $push: {
                        statusHistory: {
                            status,
                            updatedBy: req.user._id
                        }
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!updated) {
                throw businessError(
                    'Trạng thái đơn đã thay đổi',
                    409
                );
            }

            // DONG BO CONG VIEC NHAN VIEN
            const finished = [
                'picked_up',
                'ready',
                'delivered'
            ].includes(status);

            await Assignment.updateMany(
                assignmentFilter,
                {
                    $set: {
                        status: finished
                            ? 'completed'
                            : 'processing'
                    }
                },
                { session }
            );

            // DONG BO LICH NHAN TRA DO
            if (
                ['picked_up', 'delivered'].includes(status)
            ) {
                await Schedule.updateMany(
                    {
                        orderId: order._id,
                        type: status === 'picked_up'
                            ? 'pickup'
                            : 'delivery',
                        status: {
                            $in: ['pending', 'confirmed']
                        }
                    },
                    {
                        $set: {
                            status: 'completed',
                            completedAt: new Date()
                        }
                    },
                    { session }
                );
            }
        });

        res.status(200).json({
            success: true,
            message: 'Cập nhật tiến độ thành công',
            data: updated
        });

    } catch (error) {
        next(error);

    } finally {
        await session.endSession();
    }
};

// KHACH HANG XAC NHAN DA NHAN DO
exports.confirmReceived = async (req, res, next) => {
    try {
        const order = await findAllowedOrder(req);

        if (req.user.role !== 'customer') {
            throw businessError(
                'Chỉ khách hàng mới được xác nhận nhận đồ',
                403
            );
        }

        const updated = await Order.findOneAndUpdate(
            {
                _id: order._id,
                customerId: req.user._id,
                status: 'delivered'
            },
            {
                $set: {
                    status: 'completed'
                },
                $push: {
                    statusHistory: {
                        status: 'completed',
                        updatedBy: req.user._id
                    }
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            throw businessError(
                'Đơn hàng chưa được giao hoặc đã hoàn thành',
                409
            );
        }

        res.status(200).json({
            success: true,
            message: 'Xác nhận nhận đồ thành công',
            data: updated
        });

    } catch (error) {
        next(error);
    }
};