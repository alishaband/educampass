import React from "react";
import { X, Star, ExternalLink } from "lucide-react";

export default function CompareModal({ schools, onClose, onRemove }) {
  if (!schools || schools.length === 0) return null;

  const rows = [
    { label: "Suburb & Location", render: (s) => `${s.locality}, ${s.city}` },
    {
      label: "Official Website",
      render: (s) =>
        s.websiteUrl ? (
          <a
            href={s.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
          >
            {s.websiteUrl.replace(/^https?:\/\/(www\.)?/, "")} <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          "—"
        ),
    },
    { label: "College Format", render: (s) => s.type },
    { label: "Streams & Affiliation", render: (s) => s.boards.join(", ") },
    { label: "Programs / Levels", render: (s) => s.grades },
    { label: "Annual Tuition", render: (s) => `₹${s.fees.annualTuitionLakhs}L / yr` },
    { label: "Admission Fee", render: (s) => `₹${s.fees.admissionFee.toLocaleString("en-IN")}` },
    { label: "Common Form Fee", render: (s) => `₹${s.fees.applicationFee.toLocaleString("en-IN")}` },
    { label: "Student : Faculty", render: (s) => s.studentTeacherRatio },
    { label: "Rating", render: (s) => `★ ${s.rating.overall} (${s.rating.reviewCount} reviews)` },
    { label: "Campus Acres", render: (s) => `${s.campusAcres} Acres` },
    { label: "Admission Deadline", render: (s) => `${s.admissionDeadline} (${s.admissionStatus})` },
    { label: "Key Facilities", render: (s) => s.facilities.join(", ") },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-5xl w-full max-h-[88vh] overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">Side-by-Side School Matrix</h2>
            <p className="text-xs text-slate-500">Objective comparison across fees, safety, boards, and facilities</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-auto p-6">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className="text-left py-3 px-3 text-xs uppercase tracking-wider text-slate-400 w-44 border-b border-slate-200 dark:border-slate-800">
                  Parameter
                </th>
                {schools.map((s) => (
                  <th
                    key={s._id}
                    className="text-left py-3 px-4 border-b border-slate-200 dark:border-slate-800 min-w-[200px]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{s.name}</div>
                        <div className="text-xs text-amber-500 flex items-center gap-1 mt-0.5">
                          <Star className="w-3 h-3 fill-amber-400" /> {s.rating.overall}
                        </div>
                      </div>
                      <button
                        onClick={() => onRemove(s._id)}
                        className="text-xs text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-slate-100 dark:border-slate-800/70">
                  <td className="py-3 px-3 font-semibold text-slate-500 dark:text-slate-400 text-xs">
                    {row.label}
                  </td>
                  {schools.map((s) => (
                    <td key={s._id} className="py-3 px-4 text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                      {row.render(s)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
