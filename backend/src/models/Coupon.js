const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Coupon code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, 'Coupon code must be at least 3 characters'],
      maxlength: [24, 'Coupon code cannot exceed 24 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: [true, 'Discount type is required'],
    },
    discountValue: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [1, 'Discount value must be at least 1'],
    },
    minimumOrderAmount: {
      type: Number,
      default: 0,
      min: [0, 'Minimum order amount cannot be negative'],
    },
    maxDiscount: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Computes the discount amount for a given subtotal, throwing a descriptive
 * error message if the coupon is invalid, expired, or below minimum order value.
 */
couponSchema.methods.calculateDiscount = function (subtotal) {
  if (!this.isActive) {
    throw new Error('This coupon is currently inactive');
  }
  if (new Date(this.expiryDate) < new Date()) {
    throw new Error('This coupon has expired');
  }
  if (subtotal < this.minimumOrderAmount) {
    throw new Error(
      `Minimum order amount of ₹${this.minimumOrderAmount} is required for this coupon`
    );
  }

  let discount = 0;
  if (this.discountType === 'percentage') {
    discount = Math.round((subtotal * this.discountValue) / 100);
    if (this.maxDiscount > 0) {
      discount = Math.min(discount, this.maxDiscount);
    }
  } else {
    discount = this.discountValue;
  }

  return Math.min(discount, subtotal);
};

module.exports = mongoose.model('Coupon', couponSchema);
