const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const logger = require("../config/logger");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    // Find admin (explicitly select password)
    const admin = await Admin.findOne({
      username: username.toLowerCase().trim(),
    }).select("+password");

    if (!admin || !(await admin.comparePassword(password))) {
      logger.warn(`Failed login attempt for username: ${username}`);
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    const token = signToken(admin._id);
    logger.info(`Admin logged in: ${admin.username}`);

    res.json({
      success: true,
      token,
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      admin: { id: admin._id, username: admin.username },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/verify
const verify = async (req, res) => {
  res.json({
    success: true,
    admin: { id: req.admin._id, username: req.admin.username },
  });
};

module.exports = { login, verify };
