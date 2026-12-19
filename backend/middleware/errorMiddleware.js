const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Không tìm thấy đường dẫn'
    });
};

const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let status = 500;
    let message = 'Lỗi máy chủ';

    if (err.name === 'ValidationError') {
        status = 400;
        message = 'Dữ liệu không hợp lệ';
    }

    if (err.name === 'CastError') {
        status = 400;
        message = 'ID không hợp lệ';
    }

    if (err.code === 11000) {
        status = 409;
        message = 'Dữ liệu đã tồn tại';
    }

    if (err.status === 400) {
        status = 400;
        message = 'Yêu cầu không hợp lệ';
    }

    if (err.status === 413) {
        status = 413;
        message = 'Dữ liệu gửi lên quá lớn';
    }

    if (
        err.isBusinessError &&
        [400, 401, 403, 404, 409].includes(err.status)
    ) {
        status = err.status;
        message = err.message;
    }

    console.error(err.name);

    res.status(status).json({
        success: false,
        message
    });
};

module.exports = {
    notFound,
    errorHandler
};