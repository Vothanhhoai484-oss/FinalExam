const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({

    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },

    staffId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    taskType: {
        type: String,
        enum: [
            'pickup',
            'processing',
            'delivery'
        ],
        required: true
    },

    assignedAt: {
        type: Date,
        default: Date.now
    },

    status: {
        type: String,
        enum: [
            'assigned',
            'processing',
            'completed',
            'cancelled'
        ],
        default: 'assigned'
    },

    note: {
        type: String,
        maxlength: 1000,
        default: ''
    }

}, {
    timestamps: true
});

assignmentSchema.index(
    {
        orderId: 1,
        taskType: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    'Assignment',
    assignmentSchema
);