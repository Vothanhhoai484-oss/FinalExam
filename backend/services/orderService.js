const mongoose = require('mongoose');
const Service = require('../models/Service');
const crypto = require('crypto');

function businessError(message, status = 400) {
    const error = new Error(message);
    error.status = status;
    error.isBusinessError = true;
    return error;
}

async function calculateOrder(items) {
    if (!Array.isArray(items) || items.length === 0) {
        throw businessError('Vui lòng chọn dịch vụ');
    }

    if (items.length > 30) {
        throw businessError('Quá nhiều dịch vụ trong một đơn');
    }

    const result = [];
    let totalAmount = 0;
    const usedIds = new Set();

    for (const item of items) {
        if (
            !item ||
            typeof item.serviceId !== 'string' ||
            !mongoose.isValidObjectId(item.serviceId)
        ) {
            throw businessError('ID dịch vụ không hợp lệ');
        }

        const id = item.serviceId.toLowerCase();

        if (usedIds.has(id)) {
            throw businessError('Dịch vụ bị trùng');
        }

        usedIds.add(id);

        const quantity = item.quantity;

        if (
            typeof quantity !== 'number' ||
            !Number.isFinite(quantity) ||
            quantity < 0.1 ||
            quantity > 1000
        ) {
            throw businessError('Số lượng không hợp lệ');
        }

        const service = await Service.findOne({
            _id: id,
            active: true
        });

        if (!service) {
            throw businessError(
                'Dịch vụ không tồn tại hoặc đã ngừng cung cấp',
                404
            );
        }

        if (
            service.unit !== 'kg' &&
            !Number.isInteger(quantity)
        ) {
            throw businessError('Số lượng phải là số nguyên');
        }

        const subtotal = Math.round(
            service.price * quantity
        );

        result.push({
            serviceId: service._id,
            serviceName: service.name,
            quantity,
            price: service.price,
            subtotal
        });

        totalAmount += subtotal;
    }

    return {
        items: result,
        totalAmount
    };
}

function generateOrderCode() {
    return 'CW-' +
        Date.now().toString(36).toUpperCase() +
        '-' +
        crypto.randomBytes(4).toString('hex').toUpperCase();
}

function validateContact(address, phone) {
    if (
        typeof address !== 'string' ||
        !address.trim() ||
        address.length > 500
    ) {
        throw businessError('Địa chỉ không hợp lệ');
    }

    if (
        typeof phone !== 'string' ||
        !/^0\d{9}$/.test(phone.trim())
    ) {
        throw businessError('Số điện thoại không hợp lệ');
    }
}

function validatePickup(value) {
    const date = new Date(value);

    if (
        typeof value !== 'string' ||
        Number.isNaN(date.getTime()) ||
        date.getTime() <= Date.now()
    ) {
        throw businessError(
            'Lịch nhận đồ phải ở thời điểm tương lai'
        );
    }

    return date;
}

module.exports = {
    calculateOrder,
    generateOrderCode,
    validateContact,
    validatePickup,
    businessError
};