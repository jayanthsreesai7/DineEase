const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

const formatAuthResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  addresses: user.addresses || [],
  createdAt: user.createdAt,
  token: generateToken(user._id),
});

// @desc    Register a new customer account
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please provide name, email, and password.');
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400);
      throw new Error('An account with this email already exists.');
    }

    // Public registration always creates a customer account for security
    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      role: 'customer',
    });

    res.status(201).json({
      success: true,
      data: formatAuthResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user (customer, admin, or kitchen) and return JWT
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password, portal } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide both email and password.');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+password'
    );

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    // Optional portal check so Admin/Kitchen login tabs verify role clearly
    if (portal === 'admin' && user.role !== 'admin') {
      res.status(403);
      throw new Error('This portal is restricted to Restaurant Administrators.');
    }
    if (portal === 'kitchen' && !['kitchen', 'admin'].includes(user.role)) {
      res.status(403);
      throw new Error('This portal is restricted to Kitchen Staff.');
    }

    res.json({
      success: true,
      data: formatAuthResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged-in user's profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user's profile details
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, password } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (password && password.trim().length >= 6) {
      user.password = password;
    }

    const updatedUser = await user.save();
    res.json({
      success: true,
      data: formatAuthResponse(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new delivery address to customer profile
// @route   POST /api/auth/addresses
// @access  Private
const addAddress = async (req, res, next) => {
  try {
    const { label, street, city, state, zipCode, isDefault } = req.body;

    if (!street || !city || !zipCode) {
      res.status(400);
      throw new Error('Street, city, and postal/ZIP code are required.');
    }

    const user = await User.findById(req.user._id);
    if (isDefault || user.addresses.length === 0) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    user.addresses.push({
      label: label || 'Home',
      street,
      city,
      state: state || '',
      zipCode,
      isDefault: Boolean(isDefault || user.addresses.length === 0),
    });

    await user.save();
    res.status(201).json({
      success: true,
      data: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a saved delivery address
// @route   DELETE /api/auth/addresses/:addressId
// @access  Private
const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter(
      (addr) => addr._id.toString() !== req.params.addressId
    );
    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    await user.save();

    res.json({
      success: true,
      data: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  addAddress,
  deleteAddress,
};
