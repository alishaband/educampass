import express from "express";
import { dataService } from "../services/dataService.js";
import { recommendSchoolsJS, generateConversationalReply } from "../services/mlFallbackService.js";

const router = express.Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

async function callPythonML(endpoint, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1800);
  try {
    const resp = await fetch(`${AI_SERVICE_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!resp.ok) throw new Error(`ML service returned ${resp.status}`);
    return await resp.json();
  } finally {
    clearTimeout(timer);
  }
}

router.post("/recommend", async (req, res) => {
  try {
    const schools = await dataService.listSchools({});
    const preferences = req.body || {};

    try {
      const pyResult = await callPythonML("/recommend", { preferences, schools });
      return res.json({ ...pyResult, source: "python-ml-service" });
    } catch {
      const recommendations = recommendSchoolsJS(schools, preferences);
      return res.json({
        source: "express-ml-fallback",
        engine: "educompass-ml-tfidf-v1",
        recommendations,
      });
    }
  } catch (err) {
    return res.status(500).json({ error: "AI recommendation failed." });
  }
});

router.post("/chat", async (req, res) => {
  try {
    const { message = "", preferences = {} } = req.body || {};
    if (!message.trim()) {
      return res.status(400).json({ error: "Message cannot be empty." });
    }
    const schools = await dataService.listSchools({});

    try {
      const pyResult = await callPythonML("/chat", { message, preferences, schools });
      return res.json({ ...pyResult, source: "python-ml-service" });
    } catch {
      const result = generateConversationalReply(message, schools, preferences);
      return res.json({ ...result, source: "express-ml-fallback" });
    }
  } catch (err) {
    return res.status(500).json({ error: "AI chat failed." });
  }
});

export default router;
