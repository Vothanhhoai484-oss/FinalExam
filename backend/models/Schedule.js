const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({

    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },

    type: {
        type: String,
        enum: ['pickup', 'delivery'],
        required: true
    },

    scheduledAt: {
        type: Date,
        required: true
    },

    completedAt: {
        type: Date,
        default: null
    },

    status: {
        type: String,
        enum: [
            'pending',
            'confirmed',
            'completed',
            'cancelled'
        ],
        default: 'pending'
    },

    note: {
        type: String,
        default: ''
    }

}, {
    timestamps: true
});

scheduleSchema.index(
    {
        orderId: 1,
        type: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    'Schedule',
    scheduleSchema
);