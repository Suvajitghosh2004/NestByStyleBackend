const Product = require("../models/Product");
const { cloudinary } = require("../config/cloudinary");
const logger = require("../config/logger");

// GET /api/products  — public
const getProducts = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 50 } = req.query;

    const query = {};

    if (category && category !== "All") {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Product.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: products,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id  — public
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    })
      .sort({ createdAt: -1 })
      .limit(4);

    res.json({ success: true, data: product, related });
  } catch (err) {
    next(err);
  }
};

// POST /api/products  — admin only
const createProduct = async (req, res, next) => {
  try {
    const { title, description, buyLink, category, price, imageUrl } = req.body;

    let image = imageUrl || "";
    let imagePublicId = null;

    // If file uploaded via Cloudinary
    if (req.file) {
      image = req.file.path;
      imagePublicId = req.file.filename;
    }

    if (!image) {
      return res.status(400).json({
        success: false,
        message: "Image is required (upload file or provide URL)",
      });
    }

    const product = await Product.create({
      title,
      description,
      image,
      imagePublicId,
      buyLink,
      category: category || "Fashion",
      price: price || "",
    });

    logger.info(`Product created: ${product.title} (${product._id})`);

    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// PUT /api/products/:id  — admin only
const updateProduct = async (req, res, next) => {
  try {
    const { title, description, buyLink, category, price, imageUrl } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Handle new image upload
    if (req.file) {
      // Delete old Cloudinary image if exists
      if (product.imagePublicId) {
        await cloudinary.uploader.destroy(product.imagePublicId).catch(() => {});
      }
      product.image = req.file.path;
      product.imagePublicId = req.file.filename;
    } else if (imageUrl && imageUrl !== product.image) {
      // New URL provided
      if (product.imagePublicId) {
        await cloudinary.uploader.destroy(product.imagePublicId).catch(() => {});
      }
      product.image = imageUrl;
      product.imagePublicId = null;
    }

    if (title !== undefined) product.title = title;
    if (description !== undefined) product.description = description;
    if (buyLink !== undefined) product.buyLink = buyLink;
    if (category !== undefined) product.category = category;
    if (price !== undefined) product.price = price;

    await product.save();

    logger.info(`Product updated: ${product.title} (${product._id})`);

    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id  — admin only
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Delete from Cloudinary if stored there
    if (product.imagePublicId) {
      await cloudinary.uploader.destroy(product.imagePublicId).catch(() => {});
    }

    await product.deleteOne();

    logger.info(`Product deleted: ${product.title} (${product._id})`);

    res.json({ success: true, message: "Product deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct };