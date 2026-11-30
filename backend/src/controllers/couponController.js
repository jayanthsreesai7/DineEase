const Coupon = require('../models/Coupon');

// @desc    Create a new coupon
// @route   POST /api/coupons
// @access  Private/Admin
const createCoupon = async (req, res, next) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minimumOrderAmount,
      maxDiscount,
      expiryDate,
      isActive,
    } = req.body;

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      description: description || '',
      discountType,
      discountValue: Number(discountValue),
      minimumOrderAmount: Number(minimumOrderAmount) || 0,
      maxDiscount: Number(maxDiscount) || 0,
      expiryDate,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      data: coupon,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get coupons (Admin sees all; public/customer sees active non-expired offers)
// @route   GET /api/coupons
// @access  Public / Optional Admin
const getCoupons = async (req, res, next) => {
  try {
    const includeAll = req.query.all === 'true';
    const query = includeAll
      ? {}
      : { isActive: true, expiryDate: { $gte: new Date() } };

    const coupons = await Coupon.find(query).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: coupons.length,
      data: coupons,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Validate a coupon code against a cart subtotal
// @route   POST /api/coupons/validate
// @access  Public
const validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;

    if (!code) {
      res.status(400);
      throw new Error('Please enter a coupon code.');
    }

    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
    });

    if (!coupon) {
      res.status(404);
      throw new Error('Coupon code not found.');
    }

    let discount = 0;
    try {
      discount = coupon.calculateDiscount(Number(subtotal) || 0);
    } catch (err) {
      res.status(400);
      throw err;
    }

    res.json({
      success: true,
      data: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount,
        description: coupon.description,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update coupon (enable/disable, edit expiry or values)
// @route   PUT /api/coupons/:id
// @access  Private/Admin
const updateCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error('Coupon not found.');
    }

    const fields = [
      'code',
      'description',
      'discountType',
      'discountValue',
      'minimumOrderAmount',
      'maxDiscount',
      'expiryDate',
      'isActive',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        coupon[field] = req.body[field];
      }
    });

    const updated = await coupon.save();
    res.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a coupon
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      res.status(404);
      throw new Error('Coupon not found.');
    }

    await coupon.deleteOne();
    res.json({
      success: true,
      message: 'Coupon deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCoupon,
  getCoupons,
  validateCoupon,
  updateCoupon,
  deleteCoupon,
};
