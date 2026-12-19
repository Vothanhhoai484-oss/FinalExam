const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');

const generateToken = require('../utils/generateToken');

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/'
};

// KIEM TRA PHIEN DANG NHAP WEBSITE
async function getWebUser(req) {
    const token = req.cookies.cyberwash_token;

    if (!token) {
        return null;
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

        return await User.findOne({
            _id: decoded.id,
            active: true
        }).select('-password');

    } catch (error) {
        return null;
    }
}

// TRANG DANG NHAP
exports.loginPage = async (req, res, next) => {
    try {
        const user = await getWebUser(req);

        if (user) {
            return res.redirect('/dashboard');
        }

        res.render('auth/login');

    } catch (error) {
        next(error);
    }
};

// XU LY DANG NHAP WEBSITE
exports.webLogin = async (req, res, next) => {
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
                message: 'Vui lòng nhập đầy đủ thông tin'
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

        const token = generateToken(user);

        res.cookie(
            'cyberwash_token',
            token,
            {
                ...cookieOptions,
                maxAge: 24 * 60 * 60 * 1000
            }
        );

        res.status(200).json({
            success: true,
            message: 'Đăng nhập thành công',
            user: {
                fullname: user.fullname,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
};

// BAO VE TRANG WEBSITE
exports.requireWebAuth = async (req, res, next) => {
    try {
        const user = await getWebUser(req);

        if (!user) {
            res.clearCookie(
                'cyberwash_token',
                cookieOptions
            );

            return res.redirect('/login');
        }

        req.user = user;

        res.locals.user = user;

        res.setHeader('Cache-Control', 'no-store');

        next();

    } catch (error) {
        next(error);
    }
};

// DASHBOARD
exports.dashboardPage = (req, res) => {
    res.render('dashboard/index', {
        user: req.user
    });
};

// DANG XUAT
exports.logout = (req, res) => {
    res.clearCookie(
        'cyberwash_token',
        cookieOptions
    );

    res.redirect('/login');
};