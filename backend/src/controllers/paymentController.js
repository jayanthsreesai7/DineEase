const crypto = require('crypto');
const { razorpayInstance, isRazorpayConfigured } = require('../config/razorpay');

// @desc    Check if Razorpay is configured and expose public Key ID
// @route   GET /api/payments/config
// @access  Public
const getPaymentConfig = (_req, res) => {
  res.json({
    success: true,
    data: {
      razorpayEnabled: isRazorpayConfigured,
      keyId: isRazorpayConfigured ? process.env.RAZORPAY_KEY_ID : null,
    },
  });
};

// @desc    Create a Razorpay order for online checkout
// @route   POST /api/payments/create-order
// @access  Private
const createRazorpayOrder = async (req, res, next) => {
  try {
    if (!isRazorpayConfigured || !razorpayInstance) {
      res.status(400);
      throw new Error(
        'Razorpay is not configured on this server. Please use Cash on Delivery.'
      );
    }

    const { amount } = req.body;
    if (!amount || Number(amount) <= 0) {
      res.status(400);
      throw new Error('Valid amount is required.');
    }

    const order = await razorpayInstance.orders.create({
      amount: Math.round(Number(amount) * 100), // Razorpay expects paise
      currency: 'INR',
      receipt: `dineease_${Date.now()}`,
    });

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay payment signature
// @route   POST /api/payments/verify
// @access  Private
const verifyRazorpayPayment = (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!isRazorpayConfigured) {
      res.status(400);
      throw new Error('Razorpay is not configured.');
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      res.status(400);
      throw new Error('Payment signature verification failed.');
    }

    res.json({
      success: true,
      message: 'Payment verified successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPaymentConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
};
