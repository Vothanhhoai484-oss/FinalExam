require('dotenv').config();

const os = require('os');
const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

const getLocalIP = () => {
    const interfaces = os.networkInterfaces();

    const wifi = interfaces['Wi-Fi'] || interfaces['WLAN'] || [];

    for (const net of wifi) {
        if (net.family === 'IPv4' && !net.internal) {
            return net.address;
        }
    }

    for (const name of Object.keys(interfaces)) {
        for (const net of interfaces[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                return net.address;
            }
        }
    }

    return 'localhost';
};

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, HOST, () => {
            const IP = getLocalIP();

            console.log('====================================');
            console.log('CYBER WASH 2077 ONLINE');
            console.log('VO THANH HOAI - CDCNTT18A14');
            console.log('====================================');
            console.log(`Local: http://localhost:${PORT}`);
            console.log(`Mobile: http://${IP}:${PORT}`);
            console.log(`API: http://${IP}:${PORT}/api`);
            console.log('====================================');
        });

    } catch (error) {
        console.error('SERVER ERROR:', error.message);
        process.exit(1);
    }
};

startServer();