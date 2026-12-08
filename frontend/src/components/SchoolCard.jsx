import React from "react";
import { MapPin, Star, Heart, Scale, Plus, Check, CalendarClock, Sparkles, ExternalLink } from "lucide-react";

export default function SchoolCard({
  school,
  matchPercent,
  isShortlisted,
  isCompared,
  inCart,
  onView,
  onToggleShortlist,
  onToggleCompare,
  onToggleCart,
}) {
  const statusStyles = {
    Open: "bg-emerald-500/20 text-emerald-100 border-emerald-300/30",
    "Closing Soon": "bg-amber-500/25 text-amber-100 border-amber-300/40",
    Upcoming: "bg-sky-500/20 text-sky-100 border-sky-300/30",
  };

  return (
    <article className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
      {/* Banner Header */}
      <div
        className="relative h-28 p-4 flex flex-col justify-between text-white"
        style={{
          background: `linear-gradient(135deg, ${school.themeColor || "#4f46e5"}, #1e1b4b)`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
            {school.badge || school.type}
          </span>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-sm flex items-center gap-1 ${
              statusStyles[school.admissionStatus] || statusStyles.Open
            }`}
          >
            <CalendarClock className="w-3 h-3" />
            {school.admissionStatus}
          </span>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="text-xs font-medium text-white/85 flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {school.locality}, {school.city}
            </span>
          </div>

          {typeof matchPercent === "number" && (
            <div className="shrink-0 flex items-center gap-1 bg-white text-slate-900 px-2.5 py-1 rounded-full text-xs font-extrabold shadow">
              <Sparkles className="w-3 h-3 text-indigo-600" />
              <span>{matchPercent}% Fit</span>
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
              {school.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
              {school.tagline}
            </p>
          </div>
          <button
            onClick={() => onToggleShortlist(school._id)}
            aria-label={isShortlisted ? "Remove from shortlist" : "Add to shortlist"}
            aria-pressed={isShortlisted}
            className={`p-2 rounded-xl border transition shrink-0 cursor-pointer ${
              isShortlisted
                ? "bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-500"
                : "border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500"
            }`}
          >
            <Heart className={`w-4 h-4 ${isShortlisted ? "fill-rose-500" : ""}`} />
          </button>
        </div>

        {/* Boards & Type Tags */}
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
            {school.type}
          </span>
          {school.boards.map((b) => (
            <span
              key={b}
              className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              {b}
            </span>
          ))}
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            {school.grades}
          </span>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-center">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Annual Fee
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              ₹{school.fees.annualTuitionLakhs}L
            </div>
          </div>
          <div className="border-x border-slate-200 dark:border-slate-700">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Rating
            </div>
            <div className="text-sm font-extrabold text-amber-600 dark:text-amber-400 flex items-center justify-center gap-0.5">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {school.rating.overall}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Ratio
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              {school.studentTeacherRatio}
            </div>
          </div>
        </div>

        {/* Facilities Preview */}
        <div className="flex flex-wrap gap-1 mt-auto">
          {school.facilities.slice(0, 3).map((f) => (
            <span
              key={f}
              className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 px-2 py-0.5 rounded-full border border-slate-200/60 dark:border-slate-700/60"
            >
              {f}
            </span>
          ))}
          {school.facilities.length > 3 && (
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium px-1.5 py-0.5">
              +{school.facilities.length - 3} more
            </span>
          )}
        </div>

        {/* Official Website Link */}
        {school.websiteUrl && (
          <a
            href={school.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 transition"
          >
            <span className="truncate">{school.websiteUrl.replace(/^https?:\/\/(www\.)?/, "")}</span>
            <span className="inline-flex items-center gap-1 shrink-0 font-bold">
              Official Link <ExternalLink className="w-3 h-3" />
            </span>
          </a>
        )}

        {/* Actions */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => onView(school)}
            className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition cursor-pointer"
          >
            Details
          </button>
          <button
            onClick={() => onToggleCompare(school._id)}
            className={`px-2 py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1 transition cursor-pointer ${
              isCompared
                ? "bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-700 dark:text-amber-300"
                : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            {isCompared ? "Added" : "Compare"}
          </button>
          <button
            onClick={() => onToggleCart(school._id)}
            className={`px-2 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
              inCart
                ? "bg-emerald-600 text-white"
                : "bg-indigo-600 hover:bg-indigo-700 text-white"
            }`}
          >
            {inCart ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {inCart ? "In CAF" : "Apply"}
          </button>
        </div>
      </div>
    </article>
  );
}
