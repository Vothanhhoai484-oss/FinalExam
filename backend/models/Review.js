const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({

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

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
        validate: {
            validator: Number.isInteger,
            message: 'Điểm đánh giá phải là số nguyên'
        }
    },

    comment: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: ''
    }

}, {
    timestamps: true
});

module.exports = mongoose.model(
    'Review',
    reviewSchema
);