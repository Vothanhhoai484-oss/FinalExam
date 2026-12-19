const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({

    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true,
        unique: true
    },

    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0
    },

    method: {
        type: String,
        enum: [
            'cash',
            'transfer_simulated'
        ],
        default: 'cash'
    },

    status: {
        type: String,
        enum: [
            'unpaid',
            'paid',
            'refunded'
        ],
        default: 'unpaid'
    },

    paidAt: {
        type: Date,
        default: null
    },

    reconciled: {
        type: Boolean,
        default: false
    },

    reconciledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    reconciledAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

module.exports = mongoose.model(
    'Payment',
    paymentSchema
);