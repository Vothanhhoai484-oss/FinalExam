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
                'Chua cau hinh DEMO_PASSWORD hop le'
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
                role: 'admin',
                active: true
            },
            {
                fullname: 'Hoài Nam',
                email: 'hoainam@cyberwash.vn',
                password,
                phone: '0900000002',
                role: 'staff',
                active: true
            },
            {
                fullname: 'O Hương',
                email: 'ohuong@cyberwash.vn',
                password,
                phone: '0900000003',
                role: 'customer',
                active: true
            }
        ];

        for (const user of users) {
            const existing = await User.findOne({
                email: user.email
            });

            if (!existing) {
                await User.create(user);

                console.log('CREATED:', user.email);
            } else {
                console.log('EXISTS:', user.email);
            }
        }

        console.log('================================');
        console.log('SEED USERS SUCCESSFULLY');
        console.log('CYBER WASH 2077');
        console.log('VO THANH HOAI - CDCNTT18A14');
        console.log('================================');

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

seedUsers();