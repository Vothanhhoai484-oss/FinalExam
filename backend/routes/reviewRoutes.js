const express = require('express');

const {
    getReviews,
    createReview,
    updateReview,
    deleteReview
} = require('../controllers/reviewController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get(
    '/',
    authorize('admin', 'customer'),
    getReviews
);

router.post(
    '/',
    authorize('customer'),
    createReview
);

router.put(
    '/:id',
    authorize('customer'),
    updateReview
);

router.delete(
    '/:id',
    authorize('admin', 'customer'),
    deleteReview
);

module.exports = router;