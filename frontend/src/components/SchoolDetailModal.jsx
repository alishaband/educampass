import React, { useEffect, useState } from "react";
import {
  X,
  Star,
  MapPin,
  ShieldCheck,
  Calculator,
  FileText,
  MessageSquarePlus,
  Plus,
  Check,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { api } from "../api/client";

export default function SchoolDetailModal({ school, inCart, onToggleCart, onClose }) {
  const [tab, setTab] = useState("overview");
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // Unique Feature: Admission Points & Readiness Calculator state
  const [distanceBand, setDistanceBand] = useState("3km");
  const [hasSibling, setHasSibling] = useState(false);
  const [isAlumni, setIsAlumni] = useState(false);
  const [isFirstChild, setIsFirstChild] = useState(true);

  // Review form state
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revMsg, setRevMsg] = useState("");

  useEffect(() => {
    if (!school) return;
    setTab("overview");
    setLoadingReviews(true);
    api
      .getSchoolDetail(school._id)
      .then((data) => setReviews(data.reviews || []))
      .catch(() => {})
      .finally(() => setLoadingReviews(false));
  }, [school]);

  if (!school) return null;

  const pc = school.pointCriteria || {
    maxPoints: 100,
    distanceWithin3km: 45,
    distance3to6km: 30,
    sibling: 25,
    alumni: 15,
    firstChild: 15,
  };
  const distPts = distanceBand === "3km" ? pc.distanceWithin3km : distanceBand === "6km" ? pc.distance3to6km : 10;
  const totalPts = Math.min(
    pc.maxPoints,
    distPts + (hasSibling ? pc.sibling : 0) + (isAlumni ? pc.alumni : 0) + (isFirstChild ? pc.firstChild : 0)
  );
  const readinessLabel =
    totalPts >= 75 ? "High Admission Odds" : totalPts >= 50 ? "Competitive Chance" : "Consider Backup Schools";

  async function submitReview(e) {
    e.preventDefault();
    setRevMsg("");
    try {
      const { review } = await api.addReview(school._id, {
        authorName: revName || "Verified Parent",
        rating: revRating,
        title: revTitle,
        comment: revComment,
      });
      setReviews((prev) => [review, ...prev]);
      setRevName("");
      setRevTitle("");
      setRevComment("");
      setRevMsg("Thank you! Your parent review is now live.");
    } catch (err) {
      setRevMsg(err.message);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Header Banner */}
        <div
          className="p-6 text-white relative"
          style={{ background: `linear-gradient(135deg, ${school.themeColor || "#4f46e5"}, #0f172a)` }}
        >
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/20">
              {school.type}
            </span>
            {school.boards.map((b) => (
              <span key={b} className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/15">
                {b}
              </span>
            ))}
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100">
              Est. {school.establishedYear} · {school.campusAcres || "Urban"} {school.campusAcres ? "Acres" : ""}
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold pr-10">{school.name}</h2>
          <div className="flex flex-wrap items-center justify-between gap-2 mt-1.5">
            <p className="text-sm text-white/85 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {school.locality}, {school.city} ({school.state}) · {school.grades}
            </p>
            {school.websiteUrl && (
              <a
                href={school.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-slate-900 text-xs font-bold hover:bg-amber-300 transition shadow"
              >
                Visit Official Site <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 gap-4 overflow-x-auto bg-slate-50/70 dark:bg-slate-900">
          {[
            { id: "overview", label: "Overview & Fees", icon: FileText },
            { id: "points", label: "Admission Points Calculator", icon: Calculator },
            { id: "reviews", label: `Parent Reviews (${reviews.length})`, icon: MessageSquarePlus },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 py-3 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition cursor-pointer ${
                  tab === t.id
                    ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {tab === "overview" && (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    Transparent Fee Structure
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">Annual Tuition</span>
                      <span className="font-bold">₹{school.fees.annualTuitionLakhs} Lakhs/yr</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">One-time Admission Fee</span>
                      <span className="font-bold">₹{school.fees.admissionFee.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">Common Form Application Fee</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        ₹{school.fees.applicationFee.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">Transport (Monthly avg)</span>
                      <span className="font-bold">
                        {school.fees.transportMonthly ? `₹${school.fees.transportMonthly}/mo` : "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                    Admission Timeline & Eligibility
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">Status</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {school.admissionStatus}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-300">Form Deadline</span>
                      <span className="font-bold">{school.admissionDeadline}</span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                      <strong>Age Criteria:</strong> {school.ageCriteria}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      <strong>Student-Teacher Ratio:</strong> {school.studentTeacherRatio} ({school.coedStatus})
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Campus Highlights
                </h4>
                <div className="grid sm:grid-cols-3 gap-2.5">
                  {school.highlights.map((h) => (
                    <div
                      key={h}
                      className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 text-xs font-semibold text-indigo-900 dark:text-indigo-200 flex items-start gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Facilities & Documents Needed
                </h4>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {school.facilities.map((f) => (
                    <span
                      key={f}
                      className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                    >
                      {f}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {school.documentsRequired.map((d) => (
                    <span
                      key={d}
                      className="text-xs flex items-center gap-1 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-lg"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "points" && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-linear-to-r from-indigo-50 to-amber-50 dark:from-indigo-950/40 dark:to-amber-950/30 border border-indigo-200/70 dark:border-indigo-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Admission Readiness Score
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {totalPts} / {pc.maxPoints} Points
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    Estimated Tier: <strong>{readinessLabel}</strong>
                  </p>
                </div>
                <div className="w-full sm:w-48">
                  <div className="h-3 rounded-full bg-white dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-slate-700">
                    <div
                      className="h-full bg-linear-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
                      style={{ width: `${(totalPts / pc.maxPoints) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <label className="font-bold block mb-1.5">Neighborhood Distance from Campus</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "3km", label: `0–3 km (+${pc.distanceWithin3km} pts)` },
                      { id: "6km", label: `3–6 km (+${pc.distance3to6km} pts)` },
                      { id: "far", label: `6+ km (+10 pts)` },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDistanceBand(opt.id)}
                        className={`p-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                          distanceBand === opt.id
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5 pt-2">
                  <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasSibling}
                      onChange={(e) => setHasSibling(e.target.checked)}
                      className="accent-indigo-600"
                    />
                    <span className="text-xs font-semibold">Sibling Enrolled (+{pc.sibling})</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAlumni}
                      onChange={(e) => setIsAlumni(e.target.checked)}
                      className="accent-indigo-600"
                    />
                    <span className="text-xs font-semibold">Parent Alumni (+{pc.alumni})</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFirstChild}
                      onChange={(e) => setIsFirstChild(e.target.checked)}
                      className="accent-indigo-600"
                    />
                    <span className="text-xs font-semibold">First Born Child (+{pc.firstChild})</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {tab === "reviews" && (
            <div className="space-y-5">
              <form
                onSubmit={submitReview}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <div className="font-bold text-sm">Share Parent Review</div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Your name (e.g. Priya Kapoor)"
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  />
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                  >
                    <option value={5}>5 ★ — Exceptional</option>
                    <option value={4}>4 ★ — Very Good</option>
                    <option value={3}>3 ★ — Good</option>
                    <option value={2}>2 ★ — Average</option>
                  </select>
                </div>
                <input
                  value={revTitle}
                  onChange={(e) => setRevTitle(e.target.value)}
                  required
                  placeholder="Headline (e.g. Great balance of academics & sports)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
                <textarea
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  required
                  rows={2}
                  placeholder="Share honest feedback on teachers, safety, fees, or transport..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-emerald-600 font-semibold">{revMsg}</span>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                  >
                    Post Review
                  </button>
                </div>
              </form>

              {loadingReviews ? (
                <p className="text-sm text-slate-500">Loading parent reviews...</p>
              ) : reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No reviews yet. Be the first parent to share feedback!</p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <div
                      key={r._id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-sm">{r.title}</span>
                        <span className="text-xs font-bold text-amber-500 flex items-center gap-0.5">
                          <Star className="w-3.5 h-3.5 fill-amber-400" /> {r.rating}.0
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{r.comment}</p>
                      <div className="text-[11px] text-slate-400 mt-2">
                        {r.authorName} · {r.relation}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500">Common Form Fee</div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-white">
              ₹{school.fees.applicationFee.toLocaleString("en-IN")}
            </div>
          </div>
          <button
            onClick={() => onToggleCart(school._id)}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
              inCart
                ? "bg-emerald-600 text-white"
                : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20"
            }`}
          >
            {inCart ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {inCart ? "Added to Common Application" : "Add to Common Application"}
          </button>
        </div>
      </div>
    </div>
  );
}
