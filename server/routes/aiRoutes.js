import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { asyncHandler, HttpError } from "../middleware/errorHandler.js";
import { aiLimiter } from "../middleware/rateLimits.js";
import { aiEnabled, draftPost, improveContent, suggestMetadata } from "../services/ai.js";
import { CATEGORIES } from "../models/postModel.js";

const router = express.Router();

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// GET /api/ai/status -> lets the client show or hide AI features
router.get("/status", (_req, res) => res.json({ enabled: aiEnabled }));

/**
 * POST /api/ai/assist  (signed-in writers only)
 * body: { action: "suggest" | "improve" | "draft", title, content, notes, category, instruction }
 */
router.post(
  "/assist",
  protect,
  aiLimiter,
  asyncHandler(async (req, res) => {
    const action = req.body.action;
    const title = str(req.body.title, 200);
    const content = str(req.body.content, 50000);

    switch (action) {
      case "suggest": {
        if (content.length < 50) throw new HttpError(400, "Write at least a few sentences first");
        return res.json(await suggestMetadata({ title, content }));
      }
      case "improve": {
        if (content.length < 20) throw new HttpError(400, "Write some content to improve first");
        return res.json({ content: await improveContent({ title, content }, str(req.body.instruction, 300)) });
      }
      case "draft": {
        if (!title) throw new HttpError(400, "Add a title first so the assistant knows what to write about");
        const category = CATEGORIES.find((c) => c.toLowerCase() === str(req.body.category, 30).toLowerCase()) || "";
        return res.json({ content: await draftPost({ title, notes: str(req.body.notes, 4000), category }) });
      }
      default:
        throw new HttpError(400, "action must be one of: suggest, improve, draft");
    }
  })
);

export default router;
