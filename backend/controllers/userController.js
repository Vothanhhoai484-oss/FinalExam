const User = require('../models/User');
const bcrypt = require('bcryptjs');

const {
    businessError
} = require('../services/orderService');

// DANH SACH TAI KHOAN
exports.getUsers = async (req, res, next) => {
    try {
        const filter = {};

        const { role, search, active } = req.query;

        if (['admin', 'staff', 'customer'].includes(role)) {
            filter.role = role;
        }

        if (active === 'true') filter.active = true;
        if (active === 'false') filter.active = false;

        if (typeof search === 'string' && search.trim()) {
            const keyword = search.trim()
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            filter.$or = [
                { fullname: { $regex: keyword, $options: 'i' } },
                { email: { $regex: keyword, $options: 'i' } },
                { phone: { $regex: keyword, $options: 'i' } }
            ];
        }

        const users = await User.find(filter)
            .select('-password')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: users.length,
            data: users
        });

    } catch (error) {
        next(error);
    }
};

// CHI TIET TAI KHOAN
exports.getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password');

        if (!user) {
            throw businessError(
                'Không tìm thấy tài khoản',
                404
            );
        }

        res.json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
};

// THEM NHAN VIEN
exports.createUser = async (req, res, next) => {
    try {
        const {
            fullname,
            email,
            password,
            phone = '',
            address = ''
        } = req.body;

        if (
            typeof fullname !== 'string' ||
            !fullname.trim() ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            typeof phone !== 'string' ||
            typeof address !== 'string' ||
            password.length < 12 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            throw businessError(
                'Thông tin không hợp lệ hoặc mật khẩu dưới 12 ký tự'
            );
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            throw businessError('Email không hợp lệ');
        }

        const existing = await User.findOne({
            email: normalizedEmail
        });

        if (existing) {
            throw businessError('Email đã tồn tại', 409);
        }

        const user = await User.create({
            fullname: fullname.trim(),
            email: normalizedEmail,
            password: await bcrypt.hash(password, 12),
            phone: phone.trim(),
            address: address.trim(),
            role: 'staff',
            active: true
        });

        const data = user.toObject();
        delete data.password;

        res.status(201).json({
            success: true,
            message: 'Thêm nhân viên thành công',
            data
        });

    } catch (error) {
        next(error);
    }
};

// CAP NHAT TAI KHOAN
exports.updateUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            throw businessError(
                'Không tìm thấy tài khoản',
                404
            );
        }

        if (user.role === 'admin') {
            throw businessError(
                'Hãy cập nhật tài khoản Admin trong trang hồ sơ',
                403
            );
        }

        for (const field of ['fullname', 'phone', 'address']) {
            if (req.body[field] !== undefined) {
                if (
                    typeof req.body[field] !== 'string' ||
                    (field === 'fullname' && !req.body[field].trim())
                ) {
                    throw businessError(
                        'Thông tin tài khoản không hợp lệ'
                    );
                }

                user[field] = req.body[field].trim();
            }
        }

        if (req.body.active !== undefined) {
            if (typeof req.body.active !== 'boolean') {
                throw businessError('Trạng thái không hợp lệ');
            }

            user.active = req.body.active;
        }

        await user.save();

        res.json({
            success: true,
            message: 'Cập nhật tài khoản thành công',
            data: user
        });

    } catch (error) {
        next(error);
    }
};

// KHOA TAI KHOAN
exports.deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            throw businessError(
                'Không tìm thấy tài khoản',
                404
            );
        }

        if (user.role === 'admin') {
            throw businessError(
                'Không được khóa tài khoản Admin',
                403
            );
        }

        user.active = false;

        await user.save();

        res.json({
            success: true,
            message: 'Đã vô hiệu hóa tài khoản'
        });

    } catch (error) {
        next(error);
    }
};