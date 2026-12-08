import express from "express";
import { dataService } from "../services/dataService.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { parentName, phone, email = "", city = "Delhi", targetClass, notes = "" } = req.body || {};
    if (!parentName || !phone || !targetClass) {
      return res.status(400).json({ error: "Parent name, phone, and target class are required." });
    }
    const request = await dataService.createCounselingRequest({
      parentName: parentName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      city: city.trim(),
      targetClass,
      notes: notes.trim(),
    });
    return res.status(201).json({
      message: "Counseling slot confirmed! An EduCompass advisor will reach out within 2 hours.",
      request,
    });
  } catch (err) {
    return res.status(500).json({ error: "Could not submit counseling request." });
  }
});

export default router;
