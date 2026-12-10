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
        <div className="w-14 h-14 rounded-2xl bg-[#e9eff8] dark:bg-[#193052] text-[#153b6e] dark:text-amber-300 flex items-center justify-center mx-auto">
          <FileCheck2 className="w-7 h-7" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#0f2847] dark:text-white">Unified Admissions Tracker</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Sign in with your account to view your college applications, payment receipts, and interview updates.
        </p>
        <button
          onClick={onOpenAuth}
          className="px-5 py-2.5 rounded-xl bg-[#153b6e] hover:bg-[#0f2847] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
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
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0f2847] dark:text-white">Admissions Tracker</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Track applications for {user.name} · {applications.length} Common Application(s)
          </p>
        </div>
        <button
          onClick={onGoDiscover}
          className="px-4 py-2 rounded-xl bg-[#153b6e] hover:bg-[#0f2847] text-white text-xs font-bold cursor-pointer"
        >
          + Apply to More Colleges
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white dark:bg-[#101e33] border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            You haven’t submitted a Common Application Form yet. Add colleges to your CAF cart and complete checkout
            to track their progress here.
          </p>
          <button
            onClick={onGoDiscover}
            className="px-4 py-2 rounded-xl bg-[#0f2847] dark:bg-white text-white dark:text-[#0f2847] text-xs font-bold cursor-pointer"
          >
            Browse Colleges
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((application) => (
            <div
              key={application._id}
              className="rounded-3xl bg-white dark:bg-[#101e33] border border-slate-200 dark:border-slate-700/80 p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-xs font-bold text-[#153b6e] dark:text-amber-300">
                    {application.applicationNumber}
                  </span>
                  <h3 className="font-bold text-lg text-[#0f2847] dark:text-white">
                    {application.studentDetails.studentName} · {application.studentDetails.targetGrade}
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Paid ₹{application.totalAmount?.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {application.schoolsSnapshot.map((school) => {
                  const activeStageIndex = STAGES.indexOf(school.status);
                  return (
                    <div
                      key={school.schoolId}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-[#0f2847] dark:text-white">{school.name}</div>
                          <div className="text-xs text-slate-600 dark:text-slate-300">{school.city}</div>
                        </div>
                        {school.status !== "Offer Received" && (
                          <button
                            onClick={() => onAdvanceStage(application._id, school.schoolId, school.status)}
                            className="px-3 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1 cursor-pointer"
                          >
                            <FastForward className="w-3 h-3" /> Move to Next Stage
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-2">
                        {STAGES.map((stage, stageIndex) => (
                          <div key={stage} className="space-y-1">
                            <div
                              className={`h-2 rounded-full ${
                                stageIndex <= activeStageIndex
                                  ? "bg-emerald-500"
                                  : "bg-slate-200 dark:bg-slate-700"
                              }`}
                            />
                            <div
                              className={`text-[10px] font-semibold ${
                                stageIndex <= activeStageIndex
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-slate-400"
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
