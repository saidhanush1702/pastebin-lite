import express from "express";
import Paste from "../models/Paste.js";
import { nanoid } from "nanoid";

const router = express.Router();

/* Health Check */
router.get("/healthz", async (req, res) => {
  try {
    await Paste.findOne();
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false });
  }
});

/* Create Paste */
router.post("/pastes", async (req, res) => {
  const { content, ttl_seconds, max_views } = req.body;

  if (!content || typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ error: "Invalid content" });
  }

  if (ttl_seconds && (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)) {
    return res.status(400).json({ error: "Invalid ttl_seconds" });
  }

  if (max_views && (!Number.isInteger(max_views) || max_views < 1)) {
    return res.status(400).json({ error: "Invalid max_views" });
  }

  let expiresAt = null;
  if (ttl_seconds) {
    expiresAt = new Date(Date.now() + ttl_seconds * 1000);
  }

  const paste = await Paste.create({
    _id: nanoid(8),
    content,
    expiresAt,
    maxViews: max_views ?? null
  });

  res.json({
    id: paste._id,
    url: `${process.env.BASE_URL}/p/${paste._id}`
  });
});


router.get("/pastes", async (req, res) => {
  try {
    const pastes = await Paste.find().sort({ createdAt: -1 });
    const now = new Date();

    const result = pastes.map(p => {
      let remainingSeconds = null;
      if (p.expiresAt) {
        const diff = p.expiresAt.getTime() - now.getTime();
        remainingSeconds = diff > 0 ? Math.floor(diff / 1000) : 0;
      }

      let remainingViews = null;
      if (p.maxViews) {
        remainingViews = Math.max(p.maxViews - p.views, 0);
      }

      return {
        id: p._id,
        contentPreview: p.content.substring(0, 40),
        fullContent: p.content,          // ✅ added
        remainingSeconds,
        remainingViews,
        originalMaxViews: p.maxViews     // ✅ added
      };
    });

    res.json(result);
  } catch (err) {
    console.error("List Pastes Error:", err);
    res.status(500).json({ error: "Server error" }); // ✅ always JSON
  }
});


/* Helper: get current time (test mode support) */
function getNow(req) {
  if (process.env.TEST_MODE === "1" && req.headers["x-test-now-ms"]) {
    return new Date(Number(req.headers["x-test-now-ms"]));
  }
  return new Date();
}

/* Fetch Paste API */
router.get("/pastes/:id", async (req, res) => {
  const paste = await Paste.findById(req.params.id);

  if (!paste) return res.status(404).json({ error: "Not found" });

  const now = getNow(req);

  if (paste.expiresAt && now > paste.expiresAt) {
    return res.status(404).json({ error: "Expired" });
  }

  if (paste.maxViews && paste.views >= paste.maxViews) {
    return res.status(404).json({ error: "View limit reached" });
  }

  paste.views += 1;
  await paste.save();

  res.json({
    content: paste.content,
    remaining_views: paste.maxViews
      ? paste.maxViews - paste.views
      : null,
    expires_at: paste.expiresAt
  });
});

/* HTML View */
router.get("/p/:id", async (req, res) => {
  const paste = await Paste.findById(req.params.id);
  if (!paste) return res.status(404).send("Not found");

  const now = getNow(req);

  if (
    (paste.expiresAt && now > paste.expiresAt) ||
    (paste.maxViews && paste.views >= paste.maxViews)
  ) {
    return res.status(404).send("Not found");
  }

  paste.views += 1;
  await paste.save();

  res.send(`
    <html>
      <body style="font-family:sans-serif;white-space:pre-wrap">
        ${paste.content.replace(/</g,"&lt;")}
      </body>
    </html>
  `);
});

export default router;
