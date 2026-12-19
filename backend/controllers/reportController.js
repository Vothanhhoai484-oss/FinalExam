const Order = require('../models/Order');
const Payment = require('../models/Payment');

const {
    businessError
} = require('../services/orderService');

// BAO VE DU LIEU CSV
function escapeCSV(value) {
    let text = String(value ?? '');

    if (
        typeof value === 'string' &&
        /^[\s]*[=+\-@]/.test(text)
    ) {
        text = "'" + text;
    }

    if (/^[\t\r\n]/.test(text)) {
        text = "'" + text;
    }

    return '"' + text.replace(/"/g, '""') + '"';
}

function formatDate(value) {
    if (!value) return '';

    return new Date(value).toLocaleString(
        'vi-VN',
        {
            timeZone: 'Asia/Ho_Chi_Minh'
        }
    );
}

// XUAT BAO CAO
exports.exportReport = async (req, res, next) => {
    try {
        const type = req.query.type || 'orders';

        const rows = [];

        let filename;

        if (type === 'orders') {
            const orders = await Order.find()
                .populate(
                    'customerId',
                    'fullname email phone'
                )
                .sort({ createdAt: -1 })
                .lean();

            rows.push([
                'Mã đơn hàng',
                'Khách hàng',
                'Email',
                'Số điện thoại',
                'Tổng tiền',
                'Trạng thái',
                'Ngày tạo'
            ]);

            const statuses = {
                pending: 'Chờ xác nhận',
                confirmed: 'Đã xác nhận',
                picked_up: 'Đã nhận đồ',
                washing: 'Đang giặt',
                drying: 'Đang sấy',
                ironing: 'Đang ủi',
                ready: 'Đã đóng gói',
                delivering: 'Đang giao',
                delivered: 'Đã giao đồ',
                completed: 'Hoàn thành',
                cancelled: 'Đã hủy'
            };

            for (const order of orders) {
                rows.push([
                    order.orderCode,
                    order.customerId?.fullname || '',
                    order.customerId?.email || '',
                    order.phone,
                    order.totalAmount,
                    statuses[order.status] || order.status,
                    formatDate(order.createdAt)
                ]);
            }

            filename = 'CyberWash_Orders.csv';

        } else if (type === 'payments') {

            const payments = await Payment.find()
                .populate('orderId', 'orderCode')
                .populate('customerId', 'fullname')
                .sort({ createdAt: -1 })
                .lean();

            rows.push([
                'Mã đơn hàng',
                'Khách hàng',
                'Số tiền',
                'Phương thức',
                'Thanh toán',
                'Đối soát',
                'Ngày thanh toán'
            ]);

            const statuses = {
                unpaid: 'Chưa thanh toán',
                paid: 'Đã thanh toán',
                refunded: 'Đã hoàn tiền'
            };

            for (const payment of payments) {
                rows.push([
                    payment.orderId?.orderCode || '',
                    payment.customerId?.fullname || '',
                    payment.amount,

                    payment.method === 'cash'
                        ? 'Tiền mặt'
                        : 'Chuyển khoản giả lập',

                    statuses[payment.status]
                        || payment.status,

                    payment.reconciled
                        ? 'Đã đối soát'
                        : 'Chưa đối soát',

                    formatDate(payment.paidAt)
                ]);
            }

            filename = 'CyberWash_Payments.csv';

        } else {
            throw businessError(
                'Loại báo cáo không hợp lệ'
            );
        }

        const csv = rows
            .map(row => row.map(escapeCSV).join(','))
            .join('\r\n');

        res.setHeader(
            'Content-Type',
            'text/csv; charset=utf-8'
        );

        res.setHeader(
            'Content-Disposition',
            `attachment; filename="${filename}"`
        );

        res.setHeader(
            'Cache-Control',
            'no-store'
        );

        res.status(200).send('\uFEFF' + csv);

    } catch (error) {
        next(error);
    }
};