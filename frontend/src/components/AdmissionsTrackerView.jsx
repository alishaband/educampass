import React from "react";
import { FileCheck2, FastForward, ShieldCheck, LogIn } from "lucide-react";

const STAGES = [
  "Payment Verified",
  "Docs Under Review",
  "Interaction Scheduled",
  "Offer Received",
];

export default function AdmissionsTrackerView({ user, applications, onAdvanceStage, onOpenAuth, onGoDiscover }) {
  if (!user) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center mx-auto">
          <FileCheck2 className="w-7 h-7" />
        </div>
        <h2 className="font-display text-2xl font-bold">Unified Admissions Tracker</h2>
        <p className="text-sm text-slate-500">
          Sign in with your parent account (or use our 1-click demo parent account) to view your submitted Common
          Application Forms, payment receipts, and live interview updates.
        </p>
        <button
          onClick={onOpenAuth}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <LogIn className="w-4 h-4" /> Sign In to View Applications
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Admissions Tracker</h1>
          <p className="text-sm text-slate-500">
            Live multi-school status for {user.name} · {applications.length} Common Application(s)
          </p>
        </div>
        <button
          onClick={onGoDiscover}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
        >
          + Apply to More Schools
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="p-10 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
          <p className="text-sm text-slate-500">
            You haven’t submitted a Common Application Form yet. Add schools to your CAF cart and complete sandbox
            checkout to see real-time tracking here!
          </p>
          <button
            onClick={onGoDiscover}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold cursor-pointer"
          >
            Browse Schools
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((app) => (
            <div
              key={app._id}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {app.applicationNumber}
                  </span>
                  <h3 className="font-bold text-lg">
                    {app.studentDetails.studentName} · {app.studentDetails.targetGrade}
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Paid ₹{app.totalAmount?.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {app.schoolsSnapshot.map((s) => {
                  const activeIdx = STAGES.indexOf(s.status);
                  return (
                    <div
                      key={s.schoolId}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm">{s.name}</div>
                          <div className="text-xs text-slate-500">{s.city}</div>
                        </div>
                        {s.status !== "Offer Received" && (
                          <button
                            onClick={() => onAdvanceStage(app._id, s.schoolId, s.status)}
                            className="px-3 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1 cursor-pointer"
                          >
                            <FastForward className="w-3 h-3" /> Simulate Next Stage
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-2">
                        {STAGES.map((stage, i) => (
                          <div key={stage} className="space-y-1">
                            <div
                              className={`h-2 rounded-full ${
                                i <= activeIdx ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"
                              }`}
                            />
                            <div
                              className={`text-[10px] font-semibold ${
                                i <= activeIdx ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                              }`}
                            >
                              {stage}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
