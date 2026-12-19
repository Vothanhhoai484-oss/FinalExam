
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedUsers = async () => {
    try {
        await connectDB();

        const demoPassword = process.env.DEMO_PASSWORD;

        if (
            !demoPassword ||
            demoPassword.length < 12 ||
            Buffer.byteLength(demoPassword, 'utf8') > 72
        ) {
            throw new Error(
                'Chưa cấu hình DEMO_PASSWORD hợp lệ'
            );
        }

        const password = await bcrypt.hash(
            demoPassword,
            12
        );

        const users = [
            {
                fullname: 'Võ Thanh Hoài',
                email: 'thanhhoai@cyberwash.vn',
                password,
                phone: '0900000001',
                role: 'admin'
            },
            {
                fullname: 'Nhân viên Cyber Wash',
                email: 'thanhhoai2@cyberwash.vn',
                password,
                phone: '0900000002',
                role: 'staff'
            },
            {
                fullname: 'Khách hàng Cyber Wash',
                email: 'thanhhoai3@cyberwash.vn',
                password,
                phone: '0900000003',
                role: 'customer'
            }
        ];

        for (const user of users) {
            const existing = await User.findOne({
                email: user.email
            });

            if (!existing) {
                await User.create(user);

                console.log(
                    'ĐÃ TẠO:', user.email
                );
            } else {
                console.log(
                    'ĐÃ TỒN TẠI:', user.email
                );

                if (existing.role !== user.role) {
                    console.warn(
                        'CẢNH BÁO: Vai trò chưa đúng:',
                        user.email,
                        '| Hiện tại:', existing.role,
                        '| Mong muốn:', user.role
                    );
                }
            }
        }

        console.log('================================');
        console.log('HOÀN TẤT KHỞI TẠO TÀI KHOẢN');
        console.log('CYBER WASH 2077');
        console.log('VÕ THANH HOÀI - CDCNTT18A14');
        console.log('================================');

        console.table([
            {
                'Vai trò': 'Quản trị viên',
                'Email': 'thanhhoai@cyberwash.vn'
            },
            {
                'Vai trò': 'Nhân viên',
                'Email': 'thanhhoai2@cyberwash.vn'
            },
            {
                'Vai trò': 'Khách hàng',
                'Email': 'thanhhoai3@cyberwash.vn'
            }
        ]);

    } catch (error) {
        console.error('LỖI:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedUsers();
