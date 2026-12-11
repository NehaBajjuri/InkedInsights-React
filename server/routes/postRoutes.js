import express from "express";
import mongoose from "mongoose";
import Post, { CATEGORIES } from "../models/postModel.js";
import { protect } from "../middleware/authMiddleware.js";
import { asyncHandler, HttpError } from "../middleware/errorHandler.js";

const router = express.Router();

const AUTHOR_FIELDS = "name bio";
const EDITABLE = ["title", "content", "category", "image", "tags", "isPublished"];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const matchCategory = (value) =>
  CATEGORIES.find((c) => c.toLowerCase() === String(value).toLowerCase());

// Only copy whitelisted fields from the body, never author/views/etc.
function pickPostFields(body) {
  const data = {};
  for (const key of EDITABLE) if (body[key] !== undefined) data[key] = body[key];
  if (data.category !== undefined) {
    const cat = matchCategory(data.category);
    if (!cat) throw new HttpError(400, `Category must be one of: ${CATEGORIES.join(", ")}`);
    data.category = cat;
  }
  if (typeof data.tags === "string") data.tags = data.tags.split(",");
  if (Array.isArray(data.tags)) {
    data.tags = [...new Set(data.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 10);
  }
  return data;
}

function assertId(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, "Invalid post id");
}

async function findOwnedPost(req) {
  assertId(req.params.id);
  const post = await Post.findById(req.params.id);
  if (!post) throw new HttpError(404, "Post not found");
  if (!post.author.equals(req.user._id)) throw new HttpError(403, "You can only modify your own posts");
  return post;
}

/**
 * GET /api/posts
 * Query: page, limit, category, search, author, sort (latest|popular)
 */
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const filter = { isPublished: true };

    if (req.query.category) {
      const cat = matchCategory(req.query.category);
      if (!cat) return res.json({ posts: [], page, limit, total: 0, totalPages: 0 });
      filter.category = cat;
    }
    if (req.query.author) {
      assertId(req.query.author);
      filter.author = req.query.author;
    }
    const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: rx }, { content: rx }, { tags: rx }];
    }

    const sort = req.query.sort === "popular" ? { views: -1, createdAt: -1 } : { createdAt: -1 };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("author", AUTHOR_FIELDS),
      Post.countDocuments(filter),
    ]);

    res.json({ posts, page, limit, total, totalPages: Math.ceil(total / limit) });
  })
);

// GET /api/posts/categories -> [{ name, count }]
router.get(
  "/categories",
  asyncHandler(async (_req, res) => {
    const counts = await Post.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const byName = Object.fromEntries(counts.map((c) => [c._id, c.count]));
    res.json(CATEGORIES.map((name) => ({ name, count: byName[name] || 0 })));
  })
);

// GET /api/posts/trending -> most viewed published posts
router.get(
  "/trending",
  asyncHandler(async (req, res) => {
    const limit = Math.min(10, Math.max(1, parseInt(req.query.limit, 10) || 3));
    const posts = await Post.find({ isPublished: true })
      .sort({ views: -1, createdAt: -1 })
      .limit(limit)
      .populate("author", AUTHOR_FIELDS);
    res.json(posts);
  })
);

// GET /api/posts/mine -> current user's posts including drafts
router.get(
  "/mine",
  protect,
  asyncHandler(async (req, res) => {
    const posts = await Post.find({ author: req.user._id }).sort({ createdAt: -1 }).populate("author", AUTHOR_FIELDS);
    res.json(posts);
  })
);

// GET /api/posts/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const post = await Post.findOne({ _id: req.params.id, isPublished: true }).populate("author", AUTHOR_FIELDS);
    if (!post) throw new HttpError(404, "Post not found");
    res.json(post);
  })
);

// POST /api/posts/:id/view -> record a page view (client calls once per session)
router.post(
  "/:id/view",
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const post = await Post.findOneAndUpdate(
      { _id: req.params.id, isPublished: true },
      { $inc: { views: 1 } },
      { new: true, projection: { views: 1 } }
    );
    if (!post) throw new HttpError(404, "Post not found");
    res.json({ views: post.views });
  })
);

router.post(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const post = await Post.create({ ...pickPostFields(req.body), author: req.user._id });
    await post.populate("author", AUTHOR_FIELDS);
    res.status(201).json(post);
  })
);

router.put(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const post = await findOwnedPost(req);
    post.set(pickPostFields(req.body));
    await post.save();
    await post.populate("author", AUTHOR_FIELDS);
    res.json(post);
  })
);

router.delete(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const post = await findOwnedPost(req);
    await post.deleteOne();
    res.json({ message: "Post deleted", id: post.id });
  })
);

export default router;
