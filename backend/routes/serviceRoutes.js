const express = require('express');

const {
    getServices,
    getServiceById,
    createService,
    updateService,
    deleteService
} = require('../controllers/serviceController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getServices);

router.get('/:id', protect, getServiceById);

router.post(
    '/',
    protect,
    authorize('admin'),
    createService
);

router.put(
    '/:id',
    protect,
    authorize('admin'),
    updateService
);

router.delete(
    '/:id',
    protect,
    authorize('admin'),
    deleteService
);

module.exports = router;