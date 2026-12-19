const express = require('express');

const {
    getAssignments,
    getMyAssignments,
    getAssignmentById,
    createAssignment,
    updateAssignment,
    cancelAssignment
} = require('../controllers/assignmentController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin', 'staff'));

router.get('/', getAssignments);

router.get(
    '/my',
    authorize('staff'),
    getMyAssignments
);

router.get('/:id', getAssignmentById);

router.post(
    '/',
    authorize('admin'),
    createAssignment
);

router.put('/:id', updateAssignment);

router.delete(
    '/:id',
    authorize('admin'),
    cancelAssignment
);

module.exports = router;