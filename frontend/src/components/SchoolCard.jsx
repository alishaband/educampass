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
    Open: "bg-slate-950/45 text-emerald-200 border-emerald-300/40",
    "Closing Soon": "bg-slate-950/50 text-amber-200 border-amber-300/45",
    Upcoming: "bg-slate-950/45 text-sky-200 border-sky-300/40",
  };

  return (
    <article className="group bg-white dark:bg-[#101e33] rounded-2xl border border-slate-200 dark:border-slate-700/80 overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
      {/* Banner Header */}
      <div
        className="relative h-28 p-4 flex flex-col justify-between text-white"
        style={{
          background: `linear-gradient(135deg, ${school.themeColor || "#153b6e"} 0%, #0c2240 100%)`,
        }}
      >
        <div className="absolute inset-0 bg-slate-950/20 pointer-events-none" />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-950/40 backdrop-blur-sm border border-white/25 text-white">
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

        <div className="relative z-10 flex items-end justify-between gap-2">
          <div className="text-xs font-semibold text-white flex items-center gap-1 truncate drop-shadow-xs">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {school.locality}, {school.city}
            </span>
          </div>

          {typeof matchPercent === "number" && (
            <div className="shrink-0 flex items-center gap-1 bg-white text-[#0c2240] px-2.5 py-1 rounded-full text-xs font-extrabold shadow">
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>{matchPercent}% Fit</span>
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-[#0f2847] dark:text-white leading-snug group-hover:text-[#1d4ed8] dark:group-hover:text-amber-300 transition">
              {school.name}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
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
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#e9eff8] dark:bg-[#193052] text-[#0f2847] dark:text-sky-200">
            {school.type}
          </span>
          {school.boards.map((b) => (
            <span
              key={b}
              className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {b}
            </span>
          ))}
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {school.grades}
          </span>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 text-center">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
              Annual Fee
            </div>
            <div className="text-sm font-extrabold text-[#0f2847] dark:text-white">
              ₹{school.fees.annualTuitionLakhs}L
            </div>
          </div>
          <div className="border-x border-slate-200 dark:border-slate-700">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
              Rating
            </div>
            <div className="text-sm font-extrabold text-amber-600 dark:text-amber-400 flex items-center justify-center gap-0.5">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {school.rating.overall}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
              Ratio
            </div>
            <div className="text-sm font-extrabold text-[#0f2847] dark:text-white">
              {school.studentTeacherRatio}
            </div>
          </div>
        </div>

        {/* Facilities Preview */}
        <div className="flex flex-wrap gap-1 mt-auto">
          {school.facilities.slice(0, 3).map((f) => (
            <span
              key={f}
              className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 px-2 py-0.5 rounded-full border border-slate-200/80 dark:border-slate-700/70"
            >
              {f}
            </span>
          ))}
          {school.facilities.length > 3 && (
            <span className="text-[11px] text-[#153b6e] dark:text-amber-300 font-semibold px-1.5 py-0.5">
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
            className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#eef3fa] dark:bg-[#172b4a] border border-[#cfddf0] dark:border-[#294775] text-xs font-semibold text-[#0f2847] dark:text-sky-200 hover:bg-[#e1eaf6] dark:hover:bg-[#1e375e] transition"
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
            className="px-2.5 py-2 rounded-xl text-xs font-bold bg-[#0f2847] dark:bg-slate-100 text-white dark:text-[#0f2847] hover:opacity-90 transition cursor-pointer"
          >
            Details
          </button>
          <button
            onClick={() => onToggleCompare(school._id)}
            className={`px-2 py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1 transition cursor-pointer ${
              isCompared
                ? "bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-800 dark:text-amber-300"
                : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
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
                : "bg-[#153b6e] hover:bg-[#0f2847] text-white"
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
