const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ''
    },

    category: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    unit: {
        type: String,
        enum: ['kg', 'cái', 'đôi', 'bộ'],
        default: 'kg'
    },

    image: {
        type: String,
        default: ''
    },

    active: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model(
    'Service',
    serviceSchema
);