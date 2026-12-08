import express from "express";
import { dataService } from "../services/dataService.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const STAGE_FLOW = [
  "Payment Verified",
  "Docs Under Review",
  "Interaction Scheduled",
  "Offer Received",
];

router.get("/", requireAuth, async (req, res) => {
  try {
    const applications = await dataService.listApplicationsByUser(req.user._id);
    return res.json({ applications });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load applications." });
  }
});

router.patch("/:appId/advance", requireAuth, async (req, res) => {
  try {
    const { schoolId, currentStatus } = req.body || {};
    const idx = STAGE_FLOW.indexOf(currentStatus);
    const nextStatus = idx >= 0 && idx < STAGE_FLOW.length - 1 ? STAGE_FLOW[idx + 1] : "Offer Received";
    const updated = await dataService.advanceApplicationStage(
      req.params.appId,
      req.user._id,
      schoolId,
      nextStatus
    );
    if (!updated) return res.status(404).json({ error: "Application not found." });
    return res.json({ application: updated });
  } catch (err) {
    return res.status(500).json({ error: "Could not update application stage." });
  }
});

export default router;
