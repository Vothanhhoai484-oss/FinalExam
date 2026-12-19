const mongoose = require('mongoose');

const statuses = [
    'pending',
    'confirmed',
    'picked_up',
    'washing',
    'drying',
    'ironing',
    'ready',
    'delivering',
    'delivered',
    'completed',
    'cancelled'
];

const orderSchema = new mongoose.Schema({

    orderCode: {
        type: String,
        required: true,
        unique: true
    },

    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    items: [{
        serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Service',
            required: true
        },

        serviceName: {
            type: String,
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 0.1
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        subtotal: {
            type: Number,
            required: true,
            min: 0
        }
    }],

    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },

    address: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    note: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: statuses,
        default: 'pending'
    },

    statusHistory: [{
        status: {
            type: String,
            enum: statuses,
            required: true
        },

        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },

        updatedAt: {
            type: Date,
            default: Date.now
        }
    }]

}, {
    timestamps: true
});

orderSchema.path('items').validate(
    items => items.length > 0,
    'Đơn hàng phải có ít nhất một dịch vụ'
);

module.exports = mongoose.model(
    'Order',
    orderSchema
);