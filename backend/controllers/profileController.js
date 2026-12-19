const bcrypt = require('bcryptjs');
const User = require('../models/User');

// XEM HO SO
exports.getProfile = async (req, res) => {
    res.status(200).json({
        success: true,
        data: req.user
    });
};

// CAP NHAT HO SO
exports.updateProfile = async (req, res, next) => {
    try {
        const { fullname, phone, address } = req.body;

        const updates = {};

        if (fullname !== undefined) {
            if (
                typeof fullname !== 'string' ||
                !fullname.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Họ tên không hợp lệ'
                });
            }

            updates.fullname = fullname.trim();
        }

        if (phone !== undefined) {
            if (typeof phone !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Số điện thoại không hợp lệ'
                });
            }

            updates.phone = phone.trim();
        }

        if (address !== undefined) {
            if (typeof address !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Địa chỉ không hợp lệ'
                });
            }

            updates.address = address.trim();
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Cập nhật hồ sơ thành công',
            data: user
        });

    } catch (error) {
        next(error);
    }
};

// DOI MAT KHAU
exports.changePassword = async (req, res, next) => {
    try {
        const {
            currentPassword,
            newPassword
        } = req.body;

        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string' ||
            newPassword.length < 8 ||
            Buffer.byteLength(newPassword, 'utf8') > 72
        ) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu mới tối thiểu 8 ký tự và tối đa 72 byte'
            });
        }

        const user = await User.findById(
            req.user._id
        ).select('+password');

        const validPassword = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!validPassword) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu hiện tại không chính xác'
            });
        }

        user.password = await bcrypt.hash(
            newPassword,
            12
        );

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Đổi mật khẩu thành công'
        });

    } catch (error) {
        next(error);
    }
};