const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem');
const Restaurant = require('../models/Restaurant');
const Coupon = require('../models/Coupon');
const User = require('../models/User');

const emitOrderEvent = (req, eventName, order) => {
  const io = req.app.get('io');
  if (!io) return;

  io.to('kitchen').emit(eventName, order);
  io.to('admin').emit(eventName, order);
  if (order.customerId) {
    const custId = order.customerId._id
      ? order.customerId._id.toString()
      : order.customerId.toString();
    io.to(`user:${custId}`).emit(eventName, order);
  }
};

// @desc    Place a new order (server-side price, deliveryFee & coupon verification)
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  try {
    const {
      restaurantId,
      items,
      deliveryAddress,
      customerName,
      customerPhone,
      paymentMethod,
      couponCode,
      specialInstructions,
      razorpayOrderId,
      razorpayPaymentId,
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty.');
    }

    if (
      !deliveryAddress ||
      !deliveryAddress.street ||
      !deliveryAddress.city ||
      !deliveryAddress.zipCode
    ) {
      res.status(400);
      throw new Error('Complete delivery address (street, city, zipCode) is required.');
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      res.status(404);
      throw new Error('Restaurant not found.');
    }
    if (!restaurant.isOpen) {
      res.status(400);
      throw new Error(`${restaurant.name} is currently closed for orders.`);
    }

    // Verify all food items against database and enforce single-restaurant cart rule
    const foodIds = items.map((i) => i.foodItem);
    const dbFoods = await FoodItem.find({ _id: { $in: foodIds } });
    const foodMap = new Map(dbFoods.map((f) => [f._id.toString(), f]));

    let subtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const dbFood = foodMap.get(String(item.foodItem));
      if (!dbFood) {
        res.status(404);
        throw new Error('One or more food items in your cart no longer exist.');
      }
      if (dbFood.restaurantId.toString() !== restaurant._id.toString()) {
        res.status(400);
        throw new Error('All items in an order must belong to the same restaurant.');
      }
      if (!dbFood.isAvailable) {
        res.status(400);
        throw new Error(`${dbFood.name} is currently unavailable.`);
      }

      const quantity = Math.max(1, Number(item.quantity) || 1);
      subtotal += dbFood.price * quantity;
      verifiedItems.push({
        foodItem: dbFood._id,
        name: dbFood.name,
        price: dbFood.price,
        quantity,
        image: dbFood.image,
        isVegetarian: dbFood.isVegetarian,
      });
    }

    const deliveryFee = restaurant.deliveryFee || 0;
    let discount = 0;
    let appliedCode = '';

    if (couponCode && couponCode.trim()) {
      const coupon = await Coupon.findOne({
        code: couponCode.trim().toUpperCase(),
      });
      if (!coupon) {
        res.status(400);
        throw new Error('Invalid coupon code.');
      }
      try {
        discount = coupon.calculateDiscount(subtotal);
        appliedCode = coupon.code;
      } catch (couponErr) {
        res.status(400);
        throw couponErr;
      }
    }

    const totalAmount = Math.max(0, subtotal + deliveryFee - discount);
    const resolvedMethod = paymentMethod === 'Razorpay' ? 'Razorpay' : 'COD';
    const paymentStatus =
      resolvedMethod === 'Razorpay' && razorpayPaymentId ? 'Paid' : 'Pending';

    const order = await Order.create({
      customerId: req.user._id,
      restaurantId: restaurant._id,
      customerName: customerName || req.user.name,
      customerPhone: customerPhone || req.user.phone || 'Not provided',
      items: verifiedItems,
      deliveryAddress,
      subtotal,
      deliveryFee,
      discount,
      couponCode: appliedCode,
      totalAmount,
      paymentMethod: resolvedMethod,
      paymentStatus,
      razorpayOrderId: razorpayOrderId || '',
      razorpayPaymentId: razorpayPaymentId || '',
      orderStatus: 'Order Placed',
      specialInstructions: specialInstructions || '',
      statusHistory: [
        {
          status: 'Order Placed',
          timestamp: new Date(),
          note: 'Order received by DineEase',
        },
      ],
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('restaurantId', 'name image address deliveryTime')
      .populate('customerId', 'name email phone');

    emitOrderEvent(req, 'order:new', populatedOrder);

    res.status(201).json({
      success: true,
      data: populatedOrder,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in customer's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customerId: req.user._id })
      .populate('restaurantId', 'name image cuisine address deliveryTime')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order by ID (owner, admin, or kitchen)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurantId', 'name image cuisine address deliveryTime')
      .populate('customerId', 'name email phone');

    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }

    const isOwner = order.customerId._id.toString() === req.user._id.toString();
    const isStaff = ['admin', 'kitchen'].includes(req.user.role);

    if (!isOwner && !isStaff) {
      res.status(403);
      throw new Error('You are not authorized to view this order.');
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin & Kitchen) with status and date filters
// @route   GET /api/orders
// @access  Private/Admin,Kitchen
const getAllOrders = async (req, res, next) => {
  try {
    const { status, date, restaurantId } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.orderStatus = status;
    }

    if (restaurantId) {
      query.restaurantId = restaurantId;
    }

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: start, $lte: end };
    }

    const orders = await Order.find(query)
      .populate('restaurantId', 'name image address')
      .populate('customerId', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin or Kitchen Staff)
// @route   PATCH /api/orders/:id/status
// @access  Private/Admin,Kitchen
const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }

    if (!orderStatus) {
      res.status(400);
      throw new Error('orderStatus is required.');
    }

    order.orderStatus = orderStatus;
    if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
    }
    order.statusHistory.push({
      status: orderStatus,
      timestamp: new Date(),
      note: note || `Updated by ${req.user.role}`,
    });

    await order.save();

    const populated = await Order.findById(order._id)
      .populate('restaurantId', 'name image address deliveryTime')
      .populate('customerId', 'name email phone');

    emitOrderEvent(req, 'order:updated', populated);

    res.json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Allow customer to cancel eligible orders (Order Placed or Order Accepted)
// @route   PATCH /api/orders/:id/cancel
// @access  Private
const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }

    if (
      order.customerId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to cancel this order.');
    }

    if (!['Order Placed', 'Order Accepted'].includes(order.orderStatus)) {
      res.status(400);
      throw new Error(
        `Order cannot be cancelled once it is "${order.orderStatus}".`
      );
    }

    order.orderStatus = 'Cancelled';
    if (order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refunded';
    }
    order.statusHistory.push({
      status: 'Cancelled',
      timestamp: new Date(),
      note: 'Cancelled by customer',
    });

    await order.save();

    const populated = await Order.findById(order._id)
      .populate('restaurantId', 'name image address deliveryTime')
      .populate('customerId', 'name email phone');

    emitOrderEvent(req, 'order:updated', populated);

    res.json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get real-time MongoDB analytics for Admin Dashboard
// @route   GET /api/orders/analytics/summary
// @access  Private/Admin
const getAdminAnalytics = async (_req, res, next) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      totalFoodItems,
      totalCustomers,
      totalRestaurants,
      revenueResult,
      recentOrders,
      dailySales,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({
        orderStatus: {
          $in: [
            'Order Placed',
            'Order Accepted',
            'Preparing',
            'Ready for Pickup',
            'Out for Delivery',
          ],
        },
      }),
      Order.countDocuments({ orderStatus: 'Delivered' }),
      FoodItem.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Restaurant.countDocuments(),
      Order.aggregate([
        { $match: { orderStatus: { $nin: ['Cancelled', 'Rejected'] } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      Order.find()
        .populate('restaurantId', 'name')
        .populate('customerId', 'name email')
        .sort({ createdAt: -1 })
        .limit(6),
      Order.aggregate([
        {
          $match: {
            orderStatus: { $nin: ['Cancelled', 'Rejected'] },
            createdAt: {
              $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    res.json({
      success: true,
      data: {
        totalOrders,
        totalRevenue,
        totalFoodItems,
        totalCustomers,
        totalRestaurants,
        pendingOrders,
        completedOrders,
        recentOrders,
        dailySales,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelMyOrder,
  getAdminAnalytics,
};
