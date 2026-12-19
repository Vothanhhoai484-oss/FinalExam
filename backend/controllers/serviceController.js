const Service = require('../models/Service');

// DANH SACH DICH VU
exports.getServices = async (req, res, next) => {
    try {
        const filter = {};

        if (req.user.role !== 'admin') {
            filter.active = true;
        }

        const { search, category, active } = req.query;

        if (typeof search === 'string' && search.trim()) {
            const keyword = search.trim()
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

            filter.$or = [
                {
                    name: {
                        $regex: keyword,
                        $options: 'i'
                    }
                },
                {
                    description: {
                        $regex: keyword,
                        $options: 'i'
                    }
                }
            ];
        }

        if (typeof category === 'string' && category) {
            filter.category = category;
        }

        if (req.user.role === 'admin') {
            if (active === 'true') filter.active = true;
            if (active === 'false') filter.active = false;
        }

        const services = await Service.find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: services.length,
            data: services
        });

    } catch (error) {
        next(error);
    }
};

// CHI TIET DICH VU
exports.getServiceById = async (req, res, next) => {
    try {
        const filter = { _id: req.params.id };

        if (req.user.role !== 'admin') {
            filter.active = true;
        }

        const service = await Service.findOne(filter);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy dịch vụ'
            });
        }

        res.status(200).json({
            success: true,
            data: service
        });

    } catch (error) {
        next(error);
    }
};

// THEM DICH VU
exports.createService = async (req, res, next) => {
    try {
        const {
            name,
            description,
            category,
            price,
            unit,
            image
        } = req.body;

        if (
            typeof name !== 'string' ||
            !name.trim() ||
            typeof category !== 'string' ||
            !category.trim() ||
            typeof price !== 'number' ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Thông tin dịch vụ không hợp lệ'
            });
        }

        const service = await Service.create({
            name,
            description,
            category,
            price,
            unit,
            image,
            active: true
        });

        res.status(201).json({
            success: true,
            message: 'Thêm dịch vụ thành công',
            data: service
        });

    } catch (error) {
        next(error);
    }
};

// CAP NHAT DICH VU
exports.updateService = async (req, res, next) => {
    try {
        const allowedFields = [
            'name',
            'description',
            'category',
            'price',
            'unit',
            'image',
            'active'
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (
            updates.price !== undefined &&
            (
                typeof updates.price !== 'number' ||
                !Number.isFinite(updates.price) ||
                updates.price < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Giá dịch vụ không hợp lệ'
            });
        }

        for (const field of ['name', 'category']) {
            if (
                updates[field] !== undefined &&
                (
                    typeof updates[field] !== 'string' ||
                    !updates[field].trim()
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Tên hoặc danh mục không hợp lệ'
                });
            }
        }

        if (
            updates.active !== undefined &&
            typeof updates.active !== 'boolean'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Trạng thái không hợp lệ'
            });
        }

        const service = await Service.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy dịch vụ'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Cập nhật dịch vụ thành công',
            data: service
        });

    } catch (error) {
        next(error);
    }
};

// NGUNG CUNG CAP DICH VU
exports.deleteService = async (req, res, next) => {
    try {
        const service = await Service.findByIdAndUpdate(
            req.params.id,
            { active: false },
            { new: true }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy dịch vụ'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Đã ngừng cung cấp dịch vụ'
        });

    } catch (error) {
        next(error);
    }
};