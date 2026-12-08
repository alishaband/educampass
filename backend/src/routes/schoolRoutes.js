import express from "express";
import { dataService } from "../services/dataService.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const schools = await dataService.listSchools(req.query);
    const all = await dataService.listSchools({});
    const cities = Array.from(new Set(all.map((s) => s.city))).sort();
    const boards = Array.from(new Set(all.flatMap((s) => s.boards))).sort();
    return res.json({
      count: schools.length,
      total: all.length,
      facets: { cities, boards },
      schools,
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch schools." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const school = await dataService.getSchoolById(req.params.id);
    if (!school) return res.status(404).json({ error: "School not found." });
    const reviews = await dataService.getReviews(school._id);
    return res.json({ school, reviews });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch school details." });
  }
});

router.post("/:id/reviews", optionalAuth, async (req, res) => {
  try {
    const school = await dataService.getSchoolById(req.params.id);
    if (!school) return res.status(404).json({ error: "School not found." });

    const { authorName, relation, rating, title, comment } = req.body || {};
    if (!rating || !title || !comment) {
      return res.status(400).json({ error: "Rating, headline, and review comment are required." });
    }
    const review = await dataService.addReview({
      schoolId: school._id,
      userId: req.user?._id ? String(req.user._id) : "guest",
      authorName: (authorName || req.user?.name || "Verified Parent").trim(),
      relation: (relation || "Parent").trim(),
      rating: Math.min(5, Math.max(1, Number(rating))),
      title: title.trim(),
      comment: comment.trim(),
    });
    return res.status(201).json({ review });
  } catch (err) {
    return res.status(500).json({ error: "Failed to submit review." });
  }
});

export default router;
