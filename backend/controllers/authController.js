const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

function createToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role
  };
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      throw new AppError('Name, email and password are required', 400);
    }
    if (String(password).length < 6) {
      throw new AppError('Password must be at least 6 characters', 400);
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    if (phone !== undefined && !/^\+?[0-9]{10,15}$/.test(String(phone).trim())) {
      throw new AppError('Please enter a valid phone number with 10 to 15 digits', 400);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: passwordHash,
      phone: phone ? String(phone).trim() : undefined,
      role: 'patient'
    });

    const token = createToken(user);
    res.status(201).json({
      message: 'Registration successful',
      token,
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = createToken(user);
    res.status(200).json({
      message: 'Login successful',
      token,
      user: publicUser(user)
    });
  } catch (error) {
    next(error);
  }
};
