const express = require('express');

const {
    getSchedules,
    getScheduleById,
    createSchedule,
    updateSchedule,
    cancelSchedule
} = require('../controllers/scheduleController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getSchedules);

router.get('/:id', getScheduleById);

router.post(
    '/',
    authorize('admin'),
    createSchedule
);

router.put(
    '/:id',
    authorize('admin'),
    updateSchedule
);

router.delete(
    '/:id',
    authorize('admin'),
    cancelSchedule
);

module.exports = router;