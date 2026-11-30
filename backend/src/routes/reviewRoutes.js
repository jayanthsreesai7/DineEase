const express = require('express');
const router = express.Router();
const {
  createReview,
  getRestaurantReviews,
  getFeaturedReviews,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(getFeaturedReviews).post(protect, createReview);
router.get('/:restaurantId', getRestaurantReviews);

module.exports = router;
