const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const publicUser = (user) => ({
    _id: user._id,
    fullname: user.fullname,
    email: user.email,
    phone: user.phone,
    address: user.address,
    role: user.role,
    active: user.active
});

// DANG KY
exports.register = async (req, res, next) => {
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
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập đầy đủ thông tin'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Email không hợp lệ'
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu tối thiểu 8 ký tự và tối đa 72 byte'
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email đã được sử dụng'
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const user = await User.create({
            fullname: fullname.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone,
            address,
            role: 'customer'
        });

        res.status(201).json({
            success: true,
            message: 'Đăng ký thành công',
            token: generateToken(user),
            user: publicUser(user)
        });

    } catch (error) {
        next(error);
    }
};

// DANG NHAP
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập email và mật khẩu'
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select('+password');

        if (
            !user ||
            !user.active ||
            !(await bcrypt.compare(password, user.password))
        ) {
            return res.status(401).json({
                success: false,
                message: 'Email hoặc mật khẩu không chính xác'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Đăng nhập thành công',
            token: generateToken(user),
            user: publicUser(user)
        });

    } catch (error) {
        next(error);
    }
};