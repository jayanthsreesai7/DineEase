const Restaurant = require('../models/Restaurant');
const FoodItem = require('../models/FoodItem');

// @desc    Get all restaurants with optional search, cuisine, rating & status filters
// @route   GET /api/restaurants
// @access  Public
const getRestaurants = async (req, res, next) => {
  try {
    const { search, cuisine, minRating, featured, isOpen } = req.query;
    const query = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { cuisine: regex }, { description: regex }];
    }

    if (cuisine && cuisine !== 'All') {
      query.cuisine = new RegExp(cuisine.trim(), 'i');
    }

    if (minRating) {
      query.rating = { $gte: Number(minRating) };
    }

    if (featured === 'true') {
      query.isFeatured = true;
    }

    if (isOpen === 'true') {
      query.isOpen = true;
    }

    const restaurants = await Restaurant.find(query).sort({
      isFeatured: -1,
      rating: -1,
      createdAt: -1,
    });

    res.json({
      success: true,
      count: restaurants.length,
      data: restaurants,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single restaurant with its food menu
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurantById = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      res.status(404);
      throw new Error('Restaurant not found.');
    }

    const menu = await FoodItem.find({ restaurantId: restaurant._id }).sort({
      category: 1,
      name: 1,
    });

    res.json({
      success: true,
      data: {
        ...restaurant.toObject(),
        menu,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new restaurant
// @route   POST /api/restaurants
// @access  Private/Admin
const createRestaurant = async (req, res, next) => {
  try {
    const {
      name,
      description,
      image,
      cuisine,
      address,
      deliveryTime,
      deliveryFee,
      isOpen,
      isFeatured,
    } = req.body;

    const restaurant = await Restaurant.create({
      name,
      description,
      image:
        image ||
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
      cuisine,
      address,
      deliveryTime: deliveryTime || '30-40 mins',
      deliveryFee: deliveryFee !== undefined ? Number(deliveryFee) : 40,
      isOpen: isOpen !== undefined ? isOpen : true,
      isFeatured: Boolean(isFeatured),
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      data: restaurant,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update restaurant details
// @route   PUT /api/restaurants/:id
// @access  Private/Admin
const updateRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      res.status(404);
      throw new Error('Restaurant not found.');
    }

    const fields = [
      'name',
      'description',
      'image',
      'cuisine',
      'address',
      'deliveryTime',
      'deliveryFee',
      'isOpen',
      'isFeatured',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        restaurant[field] = req.body[field];
      }
    });

    const updated = await restaurant.save();
    res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete restaurant and its menu items
// @route   DELETE /api/restaurants/:id
// @access  Private/Admin
const deleteRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      res.status(404);
      throw new Error('Restaurant not found.');
    }

    await FoodItem.deleteMany({ restaurantId: restaurant._id });
    await restaurant.deleteOne();

    res.json({
      success: true,
      message: 'Restaurant and its menu items deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
};
