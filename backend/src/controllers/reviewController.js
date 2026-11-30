const Review = require('../models/Review');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');

// @desc    Create a restaurant review (customers can review restaurants, especially after Delivered orders)
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { restaurantId, orderId, rating, comment } = req.body;

    if (!restaurantId || !rating || !comment) {
      res.status(400);
      throw new Error('Restaurant, rating, and comment are required.');
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      res.status(404);
      throw new Error('Restaurant not found.');
    }

    // If orderId is provided, verify order belongs to customer and is Delivered
    if (orderId) {
      const order = await Order.findById(orderId);
      if (!order) {
        res.status(404);
        throw new Error('Order not found.');
      }
      if (order.customerId.toString() !== req.user._id.toString()) {
        res.status(403);
        throw new Error('You can only review your own orders.');
      }
      if (order.orderStatus !== 'Delivered') {
        res.status(400);
        throw new Error('You can submit a review after the order is delivered.');
      }
      const existing = await Review.findOne({
        customerId: req.user._id,
        orderId,
      });
      if (existing) {
        res.status(400);
        throw new Error('You have already reviewed this order.');
      }
    }

    const review = await Review.create({
      customerId: req.user._id,
      restaurantId,
      orderId: orderId || undefined,
      rating: Number(rating),
      comment,
    });

    const populated = await review.populate('customerId', 'name');
    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a specific restaurant
// @route   GET /api/reviews/:restaurantId
// @access  Public
const getRestaurantReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({
      restaurantId: req.params.restaurantId,
    })
      .populate('customerId', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get latest featured customer reviews across all restaurants for Homepage
// @route   GET /api/reviews
// @access  Public
const getFeaturedReviews = async (_req, res, next) => {
  try {
    const reviews = await Review.find({ rating: { $gte: 4 } })
      .populate('customerId', 'name')
      .populate('restaurantId', 'name cuisine')
      .sort({ createdAt: -1 })
      .limit(6);

    res.json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getRestaurantReviews,
  getFeaturedReviews,
};
