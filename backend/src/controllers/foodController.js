const FoodItem = require('../models/FoodItem');
const Restaurant = require('../models/Restaurant');

// @desc    Get all food items with filters (restaurantId, category, search, vegetarian, popular, available)
// @route   GET /api/food
// @access  Public
const getFoodItems = async (req, res, next) => {
  try {
    const {
      restaurantId,
      category,
      search,
      isVegetarian,
      isAvailable,
      popular,
    } = req.query;

    const query = {};

    if (restaurantId) {
      query.restaurantId = restaurantId;
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    if (isVegetarian === 'true') {
      query.isVegetarian = true;
    } else if (isVegetarian === 'false') {
      query.isVegetarian = false;
    }

    if (isAvailable === 'true') {
      query.isAvailable = true;
    }

    if (popular === 'true') {
      query.isPopular = true;
    }

    const items = await FoodItem.find(query)
      .populate('restaurantId', 'name cuisine deliveryTime deliveryFee isOpen')
      .sort({ isPopular: -1, createdAt: -1 });

    res.json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single food item by ID
// @route   GET /api/food/:id
// @access  Public
const getFoodById = async (req, res, next) => {
  try {
    const item = await FoodItem.findById(req.params.id).populate(
      'restaurantId',
      'name cuisine deliveryTime deliveryFee isOpen'
    );

    if (!item) {
      res.status(404);
      throw new Error('Food item not found.');
    }

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new food item
// @route   POST /api/food
// @access  Private/Admin
const createFoodItem = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      image,
      category,
      isVegetarian,
      isAvailable,
      isPopular,
      restaurantId,
    } = req.body;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      res.status(404);
      throw new Error('Selected restaurant does not exist.');
    }

    const food = await FoodItem.create({
      name,
      description,
      price: Number(price),
      image:
        image ||
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
      category,
      isVegetarian: isVegetarian !== undefined ? Boolean(isVegetarian) : true,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
      isPopular: Boolean(isPopular),
      restaurantId,
    });

    const populated = await food.populate('restaurantId', 'name cuisine');
    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a food item
// @route   PUT /api/food/:id
// @access  Private/Admin
const updateFoodItem = async (req, res, next) => {
  try {
    const food = await FoodItem.findById(req.params.id);
    if (!food) {
      res.status(404);
      throw new Error('Food item not found.');
    }

    const fields = [
      'name',
      'description',
      'price',
      'image',
      'category',
      'isVegetarian',
      'isAvailable',
      'isPopular',
      'restaurantId',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        food[field] = field === 'price' ? Number(req.body[field]) : req.body[field];
      }
    });

    const updated = await food.save();
    await updated.populate('restaurantId', 'name cuisine');

    res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a food item
// @route   DELETE /api/food/:id
// @access  Private/Admin
const deleteFoodItem = async (req, res, next) => {
  try {
    const food = await FoodItem.findById(req.params.id);
    if (!food) {
      res.status(404);
      throw new Error('Food item not found.');
    }

    await food.deleteOne();
    res.json({
      success: true,
      message: 'Food item deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFoodItems,
  getFoodById,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
};
