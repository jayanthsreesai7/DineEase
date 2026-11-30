const express = require('express');
const router = express.Router();
const {
  getFoodItems,
  getFoodById,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
} = require('../controllers/foodController');
const { protect, authorize } = require('../middleware/authMiddleware');

router
  .route('/')
  .get(getFoodItems)
  .post(protect, authorize('admin'), createFoodItem);

router
  .route('/:id')
  .get(getFoodById)
  .put(protect, authorize('admin'), updateFoodItem)
  .delete(protect, authorize('admin'), deleteFoodItem);

module.exports = router;
