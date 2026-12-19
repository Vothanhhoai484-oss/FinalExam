const mongoose = require('mongoose');

const Assignment = require('../models/Assignment');
const Order = require('../models/Order');
const User = require('../models/User');

const {
    businessError
} = require('../services/orderService');

const taskTypes = [
    'pickup',
    'processing',
    'delivery'
];

function canAssign(order, taskType) {
    const allowed = {
        pickup: ['confirmed'],
        processing: [
            'confirmed',
            'picked_up',
            'washing',
            'drying',
            'ironing'
        ],
        delivery: [
            'confirmed',
            'picked_up',
            'washing',
            'drying',
            'ironing',
            'ready',
            'delivering'
        ]
    };

    return allowed[taskType]?.includes(order.status);
}

function populateAssignment(query) {
    return query
        .populate(
            'orderId',
            'orderCode status address phone totalAmount'
        )
        .populate('staffId', 'fullname email phone')
        .populate('assignedBy', 'fullname email');
}

// DANH SACH PHAN CONG
exports.getAssignments = async (req, res, next) => {
    try {
        const filter = {};

        if (req.user.role === 'staff') {
            filter.staffId = req.user._id;
        }

        const { status, taskType } = req.query;

        if (
            ['assigned', 'processing', 'completed',
             'cancelled'].includes(status)
        ) {
            filter.status = status;
        }

        if (taskTypes.includes(taskType)) {
            filter.taskType = taskType;
        }

        const assignments = await populateAssignment(
            Assignment.find(filter)
        ).sort({ assignedAt: -1 });

        res.json({
            success: true,
            count: assignments.length,
            data: assignments
        });

    } catch (error) {
        next(error);
    }
};

// CONG VIEC CA NHAN
exports.getMyAssignments = async (req, res, next) => {
    return exports.getAssignments(req, res, next);
};

// CHI TIET PHAN CONG
exports.getAssignmentById = async (req, res, next) => {
    try {
        const filter = {
            _id: req.params.id
        };

        if (req.user.role === 'staff') {
            filter.staffId = req.user._id;
        }

        const assignment = await populateAssignment(
            Assignment.findOne(filter)
        );

        if (!assignment) {
            throw businessError(
                'Không tìm thấy công việc hoặc không có quyền truy cập',
                404
            );
        }

        res.json({
            success: true,
            data: assignment
        });

    } catch (error) {
        next(error);
    }
};

// PHAN CONG NHAN VIEN
exports.createAssignment = async (req, res, next) => {
    try {
        const {
            orderId,
            staffId,
            taskType,
            note = ''
        } = req.body;

        if (
            typeof orderId !== 'string' ||
            typeof staffId !== 'string' ||
            !mongoose.isValidObjectId(orderId) ||
            !mongoose.isValidObjectId(staffId)
        ) {
            throw businessError('ID không hợp lệ');
        }

        if (!taskTypes.includes(taskType)) {
            throw businessError(
                'Loại công việc không hợp lệ'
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

        if (!canAssign(order, taskType)) {
            throw businessError(
                'Trạng thái đơn hàng không phù hợp để phân công',
                409
            );
        }

        const staff = await User.findOne({
            _id: staffId,
            role: 'staff',
            active: true
        });

        if (!staff) {
            throw businessError(
                'Nhân viên không tồn tại hoặc đã bị khóa',
                404
            );
        }

        const existing = await Assignment.findOne({
            orderId,
            taskType
        });

        let assignment;

        if (existing) {
            if (existing.status !== 'cancelled') {
                throw businessError(
                    'Công việc đã được phân công',
                    409
                );
            }

            assignment = await Assignment.findOneAndUpdate(
                {
                    _id: existing._id,
                    status: 'cancelled'
                },
                {
                    $set: {
                        staffId,
                        assignedBy: req.user._id,
                        assignedAt: new Date(),
                        status: 'assigned',
                        note
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!assignment) {
                throw businessError(
                    'Công việc đã thay đổi',
                    409
                );
            }

        } else {
            assignment = await Assignment.create({
                orderId,
                staffId,
                assignedBy: req.user._id,
                taskType,
                status: 'assigned',
                note
            });
        }

        res.status(201).json({
            success: true,
            message: 'Phân công nhân viên thành công',
            data: assignment
        });

    } catch (error) {
        next(error);
    }
};

// CAP NHAT PHAN CONG
exports.updateAssignment = async (req, res, next) => {
    try {
        const filter = {
            _id: req.params.id
        };

        if (req.user.role === 'staff') {
            filter.staffId = req.user._id;
        }

        const assignment = await Assignment.findOne(filter);

        if (!assignment) {
            throw businessError(
                'Không tìm thấy công việc',
                404
            );
        }

        if (
            ['completed', 'cancelled'].includes(
                assignment.status
            )
        ) {
            throw businessError(
                'Công việc đã kết thúc',
                409
            );
        }

        const order = await Order.findById(
            assignment.orderId
        );

        if (!order || !canAssign(order, assignment.taskType)) {
            throw businessError(
                'Đơn hàng không còn phù hợp với công việc này',
                409
            );
        }

        const updates = {};

        if (req.body.staffId !== undefined) {
            if (req.user.role !== 'admin') {
                throw businessError(
                    'Bạn không có quyền đổi nhân viên',
                    403
                );
            }

            if (assignment.status !== 'assigned') {
                throw businessError(
                    'Công việc đang được xử lý',
                    409
                );
            }

            const staff = await User.findOne({
                _id: req.body.staffId,
                role: 'staff',
                active: true
            });

            if (!staff) {
                throw businessError(
                    'Nhân viên không hợp lệ',
                    404
                );
            }

            updates.staffId = staff._id;
            updates.assignedBy = req.user._id;
            updates.assignedAt = new Date();
        }

        if (req.body.status !== undefined) {
            if (
                assignment.status !== 'assigned' ||
                req.body.status !== 'processing'
            ) {
                throw businessError(
                    'Hãy cập nhật tiến độ thông qua API đơn hàng',
                    409
                );
            }

            const readyToStart = {
                pickup: ['confirmed'],
                processing: ['picked_up', 'washing', 'drying', 'ironing'],
                delivery: ['ready', 'delivering']
            };

            if (
                !readyToStart[assignment.taskType]
                    .includes(order.status)
            ) {
                throw businessError(
                    'Đơn hàng chưa đến giai đoạn thực hiện công việc',
                    409
                );
            }

            updates.status = 'processing';
        }

        if (req.body.note !== undefined) {
            if (
                typeof req.body.note !== 'string' ||
                req.body.note.length > 1000
            ) {
                throw businessError('Ghi chú không hợp lệ');
            }

            updates.note = req.body.note;
        }

        const updated = await Assignment.findOneAndUpdate(
            {
                ...filter,
                status: assignment.status,
                staffId: assignment.staffId
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updated) {
            throw businessError(
                'Công việc đã thay đổi',
                409
            );
        }

        res.json({
            success: true,
            message: 'Cập nhật phân công thành công',
            data: updated
        });

    } catch (error) {
        next(error);
    }
};

// HUY PHAN CONG
exports.cancelAssignment = async (req, res, next) => {
    try {
        const assignment = await Assignment.findOneAndUpdate(
            {
                _id: req.params.id,
                status: 'assigned'
            },
            {
                $set: {
                    status: 'cancelled'
                }
            },
            { new: true }
        );

        if (!assignment) {
            throw businessError(
                'Không tìm thấy hoặc công việc không thể hủy',
                409
            );
        }

        res.json({
            success: true,
            message: 'Hủy phân công thành công',
            data: assignment
        });

    } catch (error) {
        next(error);
    }
};