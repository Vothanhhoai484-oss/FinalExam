const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization ||
            !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Bạn chưa đăng nhập'
            });
        }

        const token = authorization.split(' ')[1];

        let decoded;

        try {
            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET,
                { algorithms: ['HS256'] }
            );
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: 'Token không hợp lệ hoặc đã hết hạn'
            });
        }

        const user = await User.findById(decoded.id)
            .select('-password');

        if (!user || !user.active) {
            return res.status(401).json({
                success: false,
                message: 'Tài khoản không tồn tại hoặc đã bị khóa'
            });
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Bạn chưa đăng nhập'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền truy cập'
            });
        }

        next();
    };
};

module.exports = {
    protect,
    authorize
};