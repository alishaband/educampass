// Pure-JS ML Engine Fallback mirroring ai-service/ml_engine.py (TF-IDF + Cosine + Weighted Feature Scoring)
// Tailored for Mumbai Suburban Colleges (Western, Central & Harbour Suburbs).

const FACILITY_SYNONYMS = {
  sports: ["sports", "pool", "swimming", "cricket", "turf", "squash", "olympic", "ground"],
  tech: ["ai", "robot", "smart", "data science", "cloud", "iot", "lab", "incubation", "tbi", "riidl", "coding"],
  arts: ["art", "auditorium", "theatre", "media", "studio", "fest", "kshitij", "umang", "cultural"],
  placement: ["placement", "bloomberg", "startup", "incubat", "internship"],
  campus: ["acre", "green", "botanical", "lake", "hostel"],
};

function tokenize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function tfidfCosine(queryTokens, docTokensList) {
  const N = docTokensList.length;
  const df = {};
  for (const tokens of docTokensList) {
    for (const t of new Set(tokens)) {
      df[t] = (df[t] || 0) + 1;
    }
  }
  const idf = (t) => Math.log((N + 1) / ((df[t] || 0) + 1)) + 1;

  const qVec = {};
  for (const t of queryTokens) qVec[t] = (qVec[t] || 0) + 1;
  for (const t of Object.keys(qVec)) qVec[t] *= idf(t);

  return docTokensList.map((docTokens) => {
    const dVec = {};
    for (const t of docTokens) dVec[t] = (dVec[t] || 0) + 1;
    let dot = 0;
    let normQ = 0;
    let normD = 0;
    for (const t of Object.keys(qVec)) normQ += qVec[t] * qVec[t];
    for (const t of Object.keys(dVec)) {
      const w = dVec[t] * idf(t);
      normD += w * w;
      if (qVec[t]) dot += qVec[t] * w;
    }
    if (!normQ || !normD) return 0;
    return dot / (Math.sqrt(normQ) * Math.sqrt(normD));
  });
}

export function extractQueryPreferences(message, schools) {
  const lower = (message || "").toLowerCase();
  const cities = Array.from(new Set(schools.map((s) => s.city)));
  const streams = ["Science", "Commerce", "Arts", "Engineering", "Management", "Autonomous", "FYJC", "Deemed University"];

  const matchedCities = cities.filter((c) => lower.includes(c.toLowerCase()));
  const matchedBoards = streams.filter((b) => lower.includes(b.toLowerCase()));
  if (!matchedBoards.length) {
    if (/\bb\.?tech|b\.?e\.?|cet|jee|coding|cs|it\b/.test(lower)) matchedBoards.push("Engineering");
    else if (/\bb\.?com|baf|bms|finance|ca\b/.test(lower)) matchedBoards.push("Commerce");
    else if (/\bjunior|11th|12th|hsc\b/.test(lower)) matchedBoards.push("FYJC");
  }

  let schoolType = null;
  if (/\bengineering|b\.?tech|cet|jee\b/.test(lower)) schoolType = "Engineering & Tech";
  else if (/\bdeemed|university|iit\b/.test(lower)) schoolType = "Deemed University";
  else if (/\bjunior|degree|fyjc|bcom|bsc|ba\b/.test(lower)) schoolType = "Junior & Degree";

  let maxBudget = null;
  const lakhMatch = lower.match(/(?:under|below|upto|up to|max|within|budget)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(?:l|lac|lakh|lakhs)?/i);
  if (lakhMatch) {
    const val = parseFloat(lakhMatch[1]);
    maxBudget = val > 25 ? val / 100000 : val;
  } else if (/\bcheap|affordable|budget|low fee|aided\b/.test(lower)) {
    maxBudget = 0.9;
  }

  const priorities = [];
  for (const [key, words] of Object.entries(FACILITY_SYNONYMS)) {
    if (words.some((w) => lower.includes(w))) priorities.push(key);
  }

  return { matchedCities, matchedBoards, schoolType, maxBudget, priorities };
}

export function recommendSchoolsJS(schools, preferences = {}) {
  const {
    queryText = "",
    city = "",
    board = "",
    schoolType = "",
    maxFeeLakhs = 99,
    priorities = [],
    topK = 5,
  } = preferences;

  const docs = schools.map((s) =>
    tokenize(
      [s.name, s.tagline, s.locality, s.city, s.suburbanZone, s.type, ...(s.boards || []), ...(s.facilities || []), ...(s.highlights || [])].join(" ")
    )
  );
  const queryTokens = tokenize([queryText, city, board, schoolType, ...(priorities || [])].join(" "));
  const textSimilarities = queryTokens.length ? tfidfCosine(queryTokens, docs) : schools.map(() => 0.35);

  const scored = schools.map((school, idx) => {
    let score = 0;
    const breakdown = { budgetFit: 0, curriculumFit: 0, locationFit: 0, facilityFit: 0, qualitySignal: 0 };

    // 1. Budget Fit (25 pts)
    const fee = school.fees?.annualTuitionLakhs || 1.0;
    const budget = Number(maxFeeLakhs) || 99;
    if (budget >= 99) {
      breakdown.budgetFit = 100;
      score += 22;
    } else if (fee <= budget) {
      breakdown.budgetFit = 100;
      score += 25;
    } else {
      const overRatio = (fee - budget) / Math.max(budget, 0.3);
      breakdown.budgetFit = Math.max(0, Math.round(100 - overRatio * 75));
      score += Math.max(0, 25 - overRatio * 22);
    }

    // 2. Stream & College Format Fit (25 pts)
    let currPts = 0;
    if (!board || board === "Any" || school.boards.some((b) => b.toLowerCase() === board.toLowerCase())) {
      currPts += 13;
    }
    if (!schoolType || schoolType === "All" || school.type.toLowerCase().includes(schoolType.toLowerCase())) {
      currPts += 12;
    }
    breakdown.curriculumFit = Math.round((currPts / 25) * 100);
    score += currPts;

    // 3. Suburb Location Fit (15 pts)
    if (!city || city === "Anywhere" || city === "All" || school.city.toLowerCase() === city.toLowerCase()) {
      breakdown.locationFit = 100;
      score += 15;
    } else {
      breakdown.locationFit = 25;
      score += 3.5;
    }

    // 4. Campus Facilities & NLP TF-IDF Similarity (20 pts)
    const facStr = [...(school.facilities || []), ...(school.highlights || [])].join(" ").toLowerCase();
    let priorityHits = 0;
    if (priorities && priorities.length) {
      for (const p of priorities) {
        const keywords = FACILITY_SYNONYMS[p.toLowerCase()] || [p.toLowerCase()];
        if (keywords.some((kw) => facStr.includes(kw))) priorityHits += 1;
      }
      const ratio = priorityHits / priorities.length;
      const tfidfBoost = Math.min(1, textSimilarities[idx] * 2.2);
      const facScore = 0.7 * ratio + 0.3 * tfidfBoost;
      breakdown.facilityFit = Math.round(facScore * 100);
      score += facScore * 20;
    } else {
      const tfidfNorm = Math.min(1, 0.45 + textSimilarities[idx] * 1.4);
      breakdown.facilityFit = Math.round(tfidfNorm * 100);
      score += tfidfNorm * 20;
    }

    // 5. Academic & Student Rating Quality Signal (15 pts)
    const ratingNorm = Math.min(1, Math.max(0, ((school.rating?.overall || 4.0) - 3.5) / 1.5));
    breakdown.qualitySignal = Math.round(ratingNorm * 100);
    score += ratingNorm * 15;

    const matchPercent = Math.min(99, Math.max(42, Math.round(score)));

    return {
      school,
      matchPercent,
      tfidfSimilarity: Number(textSimilarities[idx].toFixed(3)),
      breakdown,
    };
  });

  scored.sort((a, b) => b.matchPercent - a.matchPercent || b.school.rating.overall - a.school.rating.overall);
  return scored.slice(0, topK);
}

export function generateConversationalReply(message, schools, currentPrefs = {}) {
  const extracted = extractQueryPreferences(message, schools);
  const mergedPrefs = {
    queryText: message,
    city: extracted.matchedCities[0] || currentPrefs.city || "",
    board: extracted.matchedBoards[0] || currentPrefs.board || "",
    schoolType: extracted.schoolType || currentPrefs.schoolType || "",
    maxFeeLakhs: extracted.maxBudget || currentPrefs.maxFeeLakhs || 99,
    priorities: extracted.priorities.length ? extracted.priorities : currentPrefs.priorities || [],
    topK: 3,
  };

  const recs = recommendSchoolsJS(schools, mergedPrefs);
  const parts = [];
  if (mergedPrefs.schoolType) parts.push(mergedPrefs.schoolType);
  if (mergedPrefs.board) parts.push(`${mergedPrefs.board} stream`);
  if (mergedPrefs.city) parts.push(`in ${mergedPrefs.city}`);
  if (mergedPrefs.maxFeeLakhs < 99) parts.push(`within ₹${mergedPrefs.maxFeeLakhs}L/yr`);
  if (mergedPrefs.priorities.length) parts.push(`strong in ${mergedPrefs.priorities.join(", ")}`);

  const summary = parts.length
    ? `Matched Mumbai suburban colleges for ${parts.join(" · ")} with official links:`
    : "Here are the top Mumbai suburban colleges from our ML recommender with official website links:";

  return {
    reply: summary,
    extractedFilters: mergedPrefs,
    recommendations: recs,
    engine: "educompass-mumbai-suburban-ml-v2",
  };
}
