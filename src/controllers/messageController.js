const Message = require("../models/Message");
const logger = require("../config/logger");

// POST /api/messages  — public (contact form)
const createMessage = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required",
      });
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    const newMessage = await Message.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim(),
      ipAddress: req.ip,
    });

    logger.info(`New contact message from: ${email}`);

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: { id: newMessage._id },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/messages  — admin only
const getMessages = async (req, res, next) => {
  try {
    const { read, page = 1, limit = 50 } = req.query;

    const query = {};
    if (read === "true") query.read = true;
    if (read === "false") query.read = false;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [messages, total, unreadCount] = await Promise.all([
      Message.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Message.countDocuments(query),
      Message.countDocuments({ read: false }),
    ]);

    const mapped = messages.map((m) => ({
      ...m,
      id: m._id.toString(),
      receivedAt: m.createdAt,
    }));

    res.json({
      success: true,
      data: mapped,
      unreadCount,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/messages/:id/read  — admin only
const markRead = async (req, res, next) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { read: true, readAt: new Date() },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    res.json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/messages/:id  — admin only
const deleteMessage = async (req, res, next) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    logger.info(`Message deleted: ${message._id}`);

    res.json({ success: true, message: "Message deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = { createMessage, getMessages, markRead, deleteMessage };