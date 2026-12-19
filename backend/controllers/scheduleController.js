const mongoose = require('mongoose');

const Schedule = require('../models/Schedule');
const Order = require('../models/Order');
const Assignment = require('../models/Assignment');

const {
    validatePickup,
    businessError
} = require('../services/orderService');

// PHAM VI DU LIEU THEO VAI TRO
async function getScope(user) {
    if (user.role === 'admin') {
        return {};
    }

    if (user.role === 'customer') {
        const ids = await Order.distinct('_id', {
            customerId: user._id
        });

        return {
            orderId: { $in: ids }
        };
    }

    const ids = await Assignment.distinct('orderId', {
        staffId: user._id,
        status: { $ne: 'cancelled' }
    });

    return {
        orderId: { $in: ids }
    };
}

// DANH SACH LICH
exports.getSchedules = async (req, res, next) => {
    try {
        const filter = await getScope(req.user);

        const { type, status, date } = req.query;

        if (['pickup', 'delivery'].includes(type)) {
            filter.type = type;
        }

        if (
            ['pending', 'confirmed', 'completed',
             'cancelled'].includes(status)
        ) {
            filter.status = status;
        }

        if (date !== undefined) {
            if (
                typeof date !== 'string' ||
                !/^\d{4}-\d{2}-\d{2}$/.test(date)
            ) {
                throw businessError('Ngày không hợp lệ');
            }

            const start = new Date(
                date + 'T00:00:00+07:00'
            );

            if (Number.isNaN(start.getTime())) {
                throw businessError('Ngày không hợp lệ');
            }

            const end = new Date(
                start.getTime() + 86400000
            );

            filter.scheduledAt = {
                $gte: start,
                $lt: end
            };
        }

        const schedules = await Schedule.find(filter)
            .populate({
                path: 'orderId',
                select: 'orderCode customerId address phone status',
                populate: {
                    path: 'customerId',
                    select: 'fullname phone'
                }
            })
            .sort({ scheduledAt: 1 });

        res.status(200).json({
            success: true,
            count: schedules.length,
            data: schedules
        });

    } catch (error) {
        next(error);
    }
};

// CHI TIET LICH
exports.getScheduleById = async (req, res, next) => {
    try {
        const scope = await getScope(req.user);

        const schedule = await Schedule.findOne({
            ...scope,
            _id: req.params.id
        }).populate('orderId');

        if (!schedule) {
            throw businessError(
                'Không tìm thấy lịch hoặc không có quyền truy cập',
                404
            );
        }

        res.status(200).json({
            success: true,
            data: schedule
        });

    } catch (error) {
        next(error);
    }
};

// TAO LICH GIAO TRA DO
exports.createSchedule = async (req, res, next) => {
    try {
        const {
            orderId,
            type,
            scheduledAt,
            note = ''
        } = req.body;

        if (
            typeof orderId !== 'string' ||
            !mongoose.isValidObjectId(orderId)
        ) {
            throw businessError('ID đơn hàng không hợp lệ');
        }

        if (type !== 'delivery') {
            throw businessError(
                'Lịch nhận đồ được tạo khi đặt đơn hàng'
            );
        }

        if (typeof note !== 'string' || note.length > 1000) {
            throw businessError('Ghi chú không hợp lệ');
        }

        const order = await Order.findById(orderId);

        if (!order) {
            throw businessError(
                'Không tìm thấy đơn hàng',
                404
            );
        }

        const allowedStatuses = [
            'confirmed',
            'picked_up',
            'washing',
            'drying',
            'ironing',
            'ready'
        ];

        if (!allowedStatuses.includes(order.status)) {
            throw businessError(
                'Không thể tạo lịch giao cho đơn này',
                409
            );
        }

        const date = validatePickup(scheduledAt);

        const pickup = await Schedule.findOne({
            orderId,
            type: 'pickup',
            status: { $ne: 'cancelled' }
        });

        if (
            !pickup ||
            date.getTime() <= pickup.scheduledAt.getTime()
        ) {
            throw businessError(
                'Lịch trả đồ phải sau lịch nhận đồ'
            );
        }

        const existing = await Schedule.findOne({
            orderId,
            type: 'delivery'
        });

        if (existing) {
            throw businessError(
                'Đơn hàng đã có lịch trả đồ. Hãy cập nhật lịch cũ',
                409
            );
        }

        const schedule = await Schedule.create({
            orderId,
            type: 'delivery',
            scheduledAt: date,
            note,
            status: 'confirmed'
        });

        res.status(201).json({
            success: true,
            message: 'Tạo lịch trả đồ thành công',
            data: schedule
        });

    } catch (error) {
        next(error);
    }
};

// CAP NHAT LICH
exports.updateSchedule = async (req, res, next) => {
    try {
        const schedule = await Schedule.findById(
            req.params.id
        );

        if (!schedule) {
            throw businessError(
                'Không tìm thấy lịch',
                404
            );
        }

        const order = await Order.findById(
            schedule.orderId
        );

        if (!order) {
            throw businessError(
                'Không tìm thấy đơn hàng',
                404
            );
        }

        if (
            ['completed', 'cancelled', 'delivered']
                .includes(order.status)
        ) {
            throw businessError(
                'Đơn hàng không thể thay đổi lịch',
                409
            );
        }

        if (schedule.status === 'completed') {
            throw businessError(
                'Lịch đã hoàn thành',
                409
            );
        }

        if (
            schedule.type === 'pickup' &&
            !['pending', 'confirmed'].includes(order.status)
        ) {
            throw businessError(
                'Đơn hàng đã được nhận đồ',
                409
            );
        }

        if (
            schedule.type === 'delivery' &&
            order.status === 'delivering'
        ) {
            throw businessError(
                'Đơn hàng đang được giao',
                409
            );
        }

        if (
            schedule.status === 'cancelled' &&
            req.body.scheduledAt === undefined
        ) {
            throw businessError(
                'Cần chọn thời gian mới để khôi phục lịch'
            );
        }

        if (req.body.scheduledAt !== undefined) {
            const date = validatePickup(
                req.body.scheduledAt
            );

            const other = await Schedule.findOne({
                orderId: order._id,
                type: schedule.type === 'pickup'
                    ? 'delivery'
                    : 'pickup',
                status: { $ne: 'cancelled' }
            });

            if (
                schedule.type === 'pickup' &&
                other &&
                date >= other.scheduledAt
            ) {
                throw businessError(
                    'Lịch nhận phải trước lịch trả đồ'
                );
            }

            if (
                schedule.type === 'delivery' &&
                (!other || date <= other.scheduledAt)
            ) {
                throw businessError(
                    'Lịch trả phải sau lịch nhận đồ'
                );
            }

            schedule.scheduledAt = date;

            schedule.status = order.status === 'pending'
                ? 'pending'
                : 'confirmed';
        }

        if (req.body.note !== undefined) {
            if (
                typeof req.body.note !== 'string' ||
                req.body.note.length > 1000
            ) {
                throw businessError('Ghi chú không hợp lệ');
            }

            schedule.note = req.body.note;
        }

        await schedule.save();

        res.status(200).json({
            success: true,
            message: 'Cập nhật lịch thành công',
            data: schedule
        });

    } catch (error) {
        next(error);
    }
};

// HUY LICH GIAO TRA
exports.cancelSchedule = async (req, res, next) => {
    try {
        const schedule = await Schedule.findById(
            req.params.id
        );

        if (!schedule) {
            throw businessError(
                'Không tìm thấy lịch',
                404
            );
        }

        if (schedule.type === 'pickup') {
            throw businessError(
                'Hãy sử dụng chức năng hủy đơn để hủy lịch nhận',
                409
            );
        }

        const order = await Order.findById(
            schedule.orderId
        );

        if (
            !order ||
            ['delivering', 'delivered', 'completed',
             'cancelled'].includes(order.status)
        ) {
            throw businessError(
                'Không thể hủy lịch của đơn hàng này',
                409
            );
        }

        if (
            !['pending', 'confirmed'].includes(schedule.status)
        ) {
            throw businessError(
                'Lịch đã hoàn thành hoặc đã hủy',
                409
            );
        }

        schedule.status = 'cancelled';

        await schedule.save();

        res.status(200).json({
            success: true,
            message: 'Hủy lịch trả đồ thành công'
        });

    } catch (error) {
        next(error);
    }
};