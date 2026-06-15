const Blog = require("../models/Blog");
const { cloudinary } = require("../config/cloudinary");
const logger = require("../config/logger");

// GET /api/blog — public (only published)
const getBlogs = async (req, res, next) => {
  try {
    const { category, page = 1, limit = 12 } = req.query;
    const query = { published: true };
    if (category && category !== "All") query.category = category;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select("-content"), // don't send full content in list
      Blog.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: blogs,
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

// GET /api/blog/admin — admin (all posts including drafts, with full content for editing)
const getAllBlogsAdmin = async (req, res, next) => {
  try {
    const blogs = await Blog.find()
      .sort({ createdAt: -1 });
    res.json({ success: true, data: blogs });
  } catch (err) {
    next(err);
  }
};

// GET /api/blog/:slug — public (single post by slug)
const getBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({
      slug: req.params.slug,
      published: true,
    });
    if (!blog) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }
    // Related posts — same category, exclude current
    const related = await Blog.find({
      category: blog.category,
      published: true,
      _id: { $ne: blog._id },
    })
      .sort({ createdAt: -1 })
      .limit(3)
      .select("-content");

    res.json({ success: true, data: blog, related });
  } catch (err) {
    next(err);
  }
};

// POST /api/blog — admin only
const createBlog = async (req, res, next) => {
  try {
    const { title, excerpt, content, category, tags, published, coverImageUrl } = req.body;

    let coverImage = coverImageUrl || "";
    let coverImagePublicId = null;

    if (req.file) {
      coverImage = req.file.path;
      coverImagePublicId = req.file.filename;
    }

    // Auto-generate unique slug
    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();

    let slug = baseSlug;
    let counter = 1;
    while (await Blog.findOne({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const parsedTags = tags
      ? (typeof tags === "string" ? tags.split(",").map((t) => t.trim()).filter(Boolean) : tags)
      : [];

    const blog = await Blog.create({
      title,
      slug,
      excerpt: excerpt || "",
      content,
      coverImage,
      coverImagePublicId,
      category: category || "Decor Ideas",
      tags: parsedTags,
      published: published === "true" || published === true,
    });

    logger.info(`Blog created: ${blog.title} (${blog._id})`);
    res.status(201).json({ success: true, data: blog });
  } catch (err) {
    next(err);
  }
};

// PUT /api/blog/:id — admin only
const updateBlog = async (req, res, next) => {
  try {
    const { title, excerpt, content, category, tags, published, coverImageUrl } = req.body;
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    if (req.file) {
      if (blog.coverImagePublicId) {
        await cloudinary.uploader.destroy(blog.coverImagePublicId).catch(() => {});
      }
      blog.coverImage = req.file.path;
      blog.coverImagePublicId = req.file.filename;
    } else if (coverImageUrl && coverImageUrl !== blog.coverImage) {
      if (blog.coverImagePublicId) {
        await cloudinary.uploader.destroy(blog.coverImagePublicId).catch(() => {});
      }
      blog.coverImage = coverImageUrl;
      blog.coverImagePublicId = null;
    }

    if (title !== undefined) {
      // Re-slug only if title changed
      if (title !== blog.title) {
        let baseSlug = title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
        let slug = baseSlug;
        let counter = 1;
        while (await Blog.findOne({ slug, _id: { $ne: blog._id } })) {
          slug = `${baseSlug}-${counter++}`;
        }
        blog.slug = slug;
      }
      blog.title = title;
    }
    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (content !== undefined) blog.content = content;
    if (category !== undefined) blog.category = category;
    if (tags !== undefined) {
      blog.tags = typeof tags === "string" ? tags.split(",").map((t) => t.trim()).filter(Boolean) : tags;
    }
    if (published !== undefined) blog.published = published === "true" || published === true;

    await blog.save();
    logger.info(`Blog updated: ${blog.title} (${blog._id})`);
    res.json({ success: true, data: blog });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/blog/:id — admin only
const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }
    if (blog.coverImagePublicId) {
      await cloudinary.uploader.destroy(blog.coverImagePublicId).catch(() => {});
    }
    await blog.deleteOne();
    logger.info(`Blog deleted: ${blog.title} (${blog._id})`);
    res.json({ success: true, message: "Post deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = { getBlogs, getAllBlogsAdmin, getBlog, createBlog, updateBlog, deleteBlog };