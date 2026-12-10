import React, { useState, useEffect } from "react";
import { Sparkles, Cpu, ArrowRight, Star, ExternalLink } from "lucide-react";
import { api } from "../api/client";

export default function AIMatchmakerView({ cities, boards, onViewSchool, onToggleCart, cartIds }) {
  const [prefs, setPrefs] = useState({
    city: "",
    board: "",
    schoolType: "",
    maxFeeLakhs: 2.5,
    priorities: ["tech"],
    queryText: "autonomous robotics placement ai lab",
    topK: 6,
  });
  const [results, setResults] = useState([]);
  const [engineSource, setEngineSource] = useState("");
  const [loading, setLoading] = useState(false);

  async function runModel(currentPrefs = prefs) {
    setLoading(true);
    try {
      const res = await api.recommendAI(currentPrefs);
      setResults(res.recommendations || []);
      setEngineSource(res.source || res.engine || "ml-engine");
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runModel();
  }, []);

  function togglePriority(tag) {
    const next = prefs.priorities.includes(tag)
      ? prefs.priorities.filter((p) => p !== tag)
      : [...prefs.priorities, tag];
    setPrefs((p) => ({ ...p, priorities: next }));
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-3xl p-6 sm:p-8 bg-linear-to-br from-[#0c2240] via-[#153969] to-[#1e4d88] text-white border border-amber-400/25 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 border border-amber-300/35 text-amber-200 mb-3">
              <Cpu className="w-3.5 h-3.5 text-amber-300" /> Python + Scikit-Learn ML Matchmaker
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">
              Mumbai College AI Fit Studio
            </h1>
            <p className="text-sm text-slate-100 mt-1 max-w-2xl">
              Tune your preferred suburb, stream, budget, and campus priorities across Mumbai Suburban colleges. Our
              TF-IDF + weighted cosine similarity model ranks matches and links directly to official websites.
            </p>
          </div>
          {engineSource && (
            <div className="px-3.5 py-2 rounded-xl bg-white/15 border border-white/25 text-xs text-white">
              Active Engine: <strong className="text-emerald-300">{engineSource}</strong>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div>
            <label className="text-xs font-semibold text-blue-100 block mb-1">Mumbai Suburb</label>
            <select
              value={prefs.city}
              onChange={(e) => setPrefs({ ...prefs, city: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#0a1b33] border border-white/20 text-sm text-white"
            >
              <option value="">All Mumbai Suburbs</option>
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-blue-100 block mb-1">Stream / Affiliation</label>
            <select
              value={prefs.board}
              onChange={(e) => setPrefs({ ...prefs, board: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#0a1b33] border border-white/20 text-sm text-white"
            >
              <option value="">Any Stream</option>
              {boards.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-blue-100 block mb-1">College Category</label>
            <select
              value={prefs.schoolType}
              onChange={(e) => setPrefs({ ...prefs, schoolType: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-[#0a1b33] border border-white/20 text-sm text-white"
            >
              <option value="">All Categories</option>
              <option value="Junior & Degree">Junior & Degree</option>
              <option value="Engineering & Tech">Engineering & Tech</option>
              <option value="Deemed University">Deemed University</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Max Annual Fee: <strong className="text-amber-300">{prefs.maxFeeLakhs >= 5 ? "No Limit" : `₹${prefs.maxFeeLakhs}L/yr`}</strong>
            </label>
            <input
              type="range"
              min="0.3"
              max="5"
              step="0.2"
              value={prefs.maxFeeLakhs}
              onChange={(e) => setPrefs({ ...prefs, maxFeeLakhs: Number(e.target.value) })}
              className="w-full accent-amber-400 mt-2"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mt-5 pt-4 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-300 mr-1">Priorities:</span>
            {[
              { id: "tech", label: "AI, Coding & Labs" },
              { id: "placement", label: "Placements & Startups" },
              { id: "sports", label: "Sports & Pool" },
              { id: "arts", label: "Cultural & Media" },
              { id: "campus", label: "Large Green Campus" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePriority(p.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  prefs.priorities.includes(p.id)
                    ? "bg-amber-400 text-slate-950 border-amber-400"
                    : "bg-white/5 text-slate-200 border-white/20 hover:bg-white/10"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => runModel(prefs)}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-orange-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 hover:opacity-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Scoring..." : "Compute ML Rankings"}
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {results.map(({ school, matchPercent, tfidfSimilarity, breakdown }, idx) => {
          const inCart = cartIds.includes(school._id);
          return (
            <div
              key={school._id}
              className="bg-white dark:bg-[#101e33] rounded-2xl border border-slate-200 dark:border-slate-700/80 p-5 flex flex-col gap-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-[#153b6e] dark:text-amber-300">
                    RANK #{idx + 1} · TF-IDF {tfidfSimilarity}
                  </span>
                  <h3 className="font-bold text-base text-[#0f2847] dark:text-white mt-0.5">{school.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {school.locality}, {school.city} · ₹{school.fees.annualTuitionLakhs}L/yr
                  </p>
                </div>
                <div className="shrink-0 w-14 h-14 rounded-2xl bg-[#eef3fa] dark:bg-[#193052] border border-[#cfddf0] dark:border-[#294775] flex flex-col items-center justify-center">
                  <span className="text-base font-extrabold text-[#153b6e] dark:text-amber-300 leading-none">
                    {matchPercent}%
                  </span>
                  <span className="text-[9px] font-bold uppercase text-slate-600 dark:text-slate-300">Match</span>
                </div>
              </div>

              {/* Explainable Bars */}
              <div className="space-y-2 text-xs">
                {[
                  { label: "Budget Fit", val: breakdown.budgetFit, color: "bg-emerald-500" },
                  { label: "Stream & Format", val: breakdown.curriculumFit, color: "bg-[#153b6e] dark:bg-sky-400" },
                  { label: "Facilities & NLP", val: breakdown.facilityFit, color: "bg-blue-600" },
                  { label: "Location", val: breakdown.locationFit, color: "bg-amber-500" },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-300 mb-0.5">
                      <span>{bar.label}</span>
                      <span className="font-bold text-slate-800 dark:text-white">{bar.val}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className={`h-full ${bar.color}`} style={{ width: `${bar.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 mt-auto gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400" /> {school.rating.overall}
                  </span>
                  {school.websiteUrl && (
                    <a
                      href={school.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-[#153b6e] dark:text-sky-300 hover:underline inline-flex items-center gap-0.5"
                    >
                      Site <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onViewSchool(school)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Inspect
                  </button>
                  <button
                    onClick={() => onToggleCart(school._id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      inCart ? "bg-emerald-600 text-white" : "bg-[#153b6e] hover:bg-[#0f2847] text-white"
                    }`}
                  >
                    {inCart ? "In CAF" : "Apply"} <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
