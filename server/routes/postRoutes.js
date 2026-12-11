import express from "express";
import mongoose from "mongoose";
import Post, { CATEGORIES } from "../models/postModel.js";
import Comment from "../models/commentModel.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";
import { asyncHandler, HttpError } from "../middleware/errorHandler.js";
import { aiLimiter, writeLimiter } from "../middleware/rateLimits.js";
import { answerQuestion, summarizePost } from "../services/ai.js";

const router = express.Router();

const AUTHOR_FIELDS = "name bio";
const EDITABLE = ["title", "content", "category", "image", "tags", "isPublished"];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const matchCategory = (value) => CATEGORIES.find((c) => c.toLowerCase() === String(value).toLowerCase());

// Only copy whitelisted fields from the body, never author/views/likes etc.
function pickPostFields(body) {
  const data = {};
  for (const key of EDITABLE) if (body[key] !== undefined) data[key] = body[key];
  for (const key of ["title", "content", "image"]) {
    if (data[key] !== undefined && typeof data[key] !== "string") throw new HttpError(400, `${key} must be text`);
  }
  if (data.isPublished !== undefined) data.isPublished = Boolean(data.isPublished);
  if (data.category !== undefined) {
    const cat = matchCategory(data.category);
    if (!cat) throw new HttpError(400, `Category must be one of: ${CATEGORIES.join(", ")}`);
    data.category = cat;
  }
  if (typeof data.tags === "string") data.tags = data.tags.split(",");
  if (data.tags !== undefined) {
    if (!Array.isArray(data.tags)) throw new HttpError(400, "tags must be a list");
    data.tags = [...new Set(data.tags.map((t) => String(t).trim().toLowerCase().replace(/^#/, "")).filter(Boolean))].slice(0, 10);
  }
  return data;
}

function assertId(id, what = "post") {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, `Invalid ${what} id`);
}

async function findOwnedPost(req) {
  assertId(req.params.id);
  const post = await Post.findById(req.params.id);
  if (!post) throw new HttpError(404, "Post not found");
  if (!post.author.equals(req.user._id)) throw new HttpError(403, "You can only modify your own posts");
  return post;
}

// Published posts are public; drafts are visible only to their author.
async function findReadablePost(req, projection) {
  assertId(req.params.id);
  const post = await Post.findById(req.params.id, projection);
  const canRead = post && (post.isPublished || (req.user && post.author.equals(req.user._id)));
  if (!canRead) throw new HttpError(404, "Post not found");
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
      assertId(req.query.author, "author");
      filter.author = req.query.author;
    }
    const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: rx }, { content: rx }, { tags: rx }];
    }

    const sort = req.query.sort === "popular" ? { likeCount: -1, views: -1, createdAt: -1 } : { createdAt: -1 };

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

// GET /api/posts/trending -> most liked / viewed published posts
router.get(
  "/trending",
  asyncHandler(async (req, res) => {
    const limit = Math.min(10, Math.max(1, parseInt(req.query.limit, 10) || 3));
    const posts = await Post.find({ isPublished: true })
      .sort({ likeCount: -1, views: -1, createdAt: -1 })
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

// GET /api/posts/:id  (drafts only for their author; includes `liked` for signed-in readers)
router.get(
  "/:id",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const post = await findReadablePost(req);
    await post.populate("author", AUTHOR_FIELDS);
    const liked = req.user ? Boolean(await Post.exists({ _id: post._id, likes: req.user._id })) : false;
    res.json({ ...post.toJSON(), liked });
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

// POST /api/posts/:id/like -> toggle the current user's like
router.post(
  "/:id/like",
  protect,
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const uid = req.user._id;
    // Atomic: only one of these matches, depending on whether the user already liked it.
    let post = await Post.findOneAndUpdate(
      { _id: req.params.id, isPublished: true, likes: { $ne: uid } },
      { $addToSet: { likes: uid }, $inc: { likeCount: 1 } },
      { new: true, projection: { likeCount: 1 } }
    );
    if (post) return res.json({ liked: true, likeCount: post.likeCount });

    post = await Post.findOneAndUpdate(
      { _id: req.params.id, isPublished: true, likes: uid },
      { $pull: { likes: uid }, $inc: { likeCount: -1 } },
      { new: true, projection: { likeCount: 1 } }
    );
    if (!post) throw new HttpError(404, "Post not found");
    res.json({ liked: false, likeCount: post.likeCount });
  })
);

// ---------- Comments ----------

router.get(
  "/:id/comments",
  optionalAuth,
  asyncHandler(async (req, res) => {
    await findReadablePost(req, { _id: 1, author: 1, isPublished: 1 });
    const comments = await Comment.find({ post: req.params.id }).sort({ createdAt: 1 }).limit(500).populate("author", "name");
    res.json(comments);
  })
);

router.post(
  "/:id/comments",
  protect,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const content = typeof req.body.content === "string" ? req.body.content.trim() : "";
    if (!content) throw new HttpError(400, "Comment can't be empty");
    assertId(req.params.id);
    const post = await Post.findOne({ _id: req.params.id, isPublished: true }, { _id: 1 });
    if (!post) throw new HttpError(404, "Post not found");

    const comment = await Comment.create({ post: post._id, author: req.user._id, content });
    await Post.updateOne({ _id: post._id }, { $inc: { commentCount: 1 } });
    await comment.populate("author", "name");
    res.status(201).json(comment);
  })
);

// Comment author or post author can delete a comment.
router.delete(
  "/:id/comments/:commentId",
  protect,
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    assertId(req.params.commentId, "comment");
    const comment = await Comment.findOne({ _id: req.params.commentId, post: req.params.id });
    if (!comment) throw new HttpError(404, "Comment not found");
    const post = await Post.findById(req.params.id, { author: 1 });
    const allowed = comment.author.equals(req.user._id) || (post && post.author.equals(req.user._id));
    if (!allowed) throw new HttpError(403, "You can't delete this comment");

    await comment.deleteOne();
    await Post.updateOne({ _id: req.params.id, commentCount: { $gt: 0 } }, { $inc: { commentCount: -1 } });
    res.json({ message: "Comment deleted", id: comment.id });
  })
);

// ---------- AI ----------

// Summaries are generated once per version of the post and cached on it.
const pendingSummaries = new Map();

router.get(
  "/:id/summary",
  aiLimiter,
  asyncHandler(async (req, res) => {
    assertId(req.params.id);
    const post = await Post.findOne({ _id: req.params.id, isPublished: true }, { title: 1, content: 1, aiSummary: 1, updatedAt: 1 });
    if (!post) throw new HttpError(404, "Post not found");
    if (post.aiSummary) return res.json({ summary: post.aiSummary, cached: true });

    const key = `${post.id}:${post.updatedAt?.getTime()}`;
    if (!pendingSummaries.has(key)) {
      pendingSummaries.set(
        key,
        summarizePost(post)
          .then(async (summary) => {
            // Only store it if the post hasn't been edited meanwhile.
            await Post.updateOne({ _id: post._id, updatedAt: post.updatedAt }, { $set: { aiSummary: summary } }, { timestamps: false });
            return summary;
          })
          .finally(() => pendingSummaries.delete(key))
      );
    }
    res.json({ summary: await pendingSummaries.get(key), cached: false });
  })
);

router.post(
  "/:id/ask",
  aiLimiter,
  asyncHandler(async (req, res) => {
    const question = typeof req.body.question === "string" ? req.body.question.trim() : "";
    if (!question) throw new HttpError(400, "Please enter a question");
    if (question.length > 500) throw new HttpError(400, "Question is too long (500 characters max)");
    assertId(req.params.id);
    const post = await Post.findOne({ _id: req.params.id, isPublished: true }, { title: 1, content: 1 });
    if (!post) throw new HttpError(404, "Post not found");
    res.json({ answer: await answerQuestion(post, question) });
  })
);

// ---------- Create / update / delete ----------

router.post(
  "/",
  protect,
  writeLimiter,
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
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();
    res.json({ message: "Post deleted", id: post.id });
  })
);

export default router;
