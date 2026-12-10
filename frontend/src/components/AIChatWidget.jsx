import React, { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Sparkles, SlidersHorizontal, ArrowUpRight, RotateCcw, ExternalLink } from "lucide-react";
import { api } from "../api/client";

const QUICK_PROMPTS = [
  "Engineering colleges in Vile Parle or Andheri",
  "Commerce colleges in Bandra or Mulund under ₹0.6L",
  "Autonomous colleges in Kandivali or Malad",
  "Top colleges in Powai or Chembur with AI labs",
];

const QUIZ_STEPS = [
  { key: "schoolType", question: "Step 1/4: Which college type are you targeting?", options: ["Junior & Degree", "Engineering & Tech", "Deemed University", "All"] },
  { key: "board", question: "Step 2/4: Preferred stream or track?", options: ["Science", "Commerce", "Arts", "Engineering", "Management", "Any"] },
  { key: "maxFeeLakhs", question: "Step 3/4: Annual tuition budget?", options: ["Up to ₹0.5L", "Up to ₹1.5L", "Up to ₹2.5L", "No Limit"] },
  { key: "priorities", question: "Step 4/4: Top campus priority?", options: ["Tech & AI Labs", "Placements", "Sports & Campus", "Cultural & Arts"] },
];

export default function AIChatWidget({ open, setOpen, onViewSchool, onApplyFilters }) {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm Nova, EduCompass's Python ML Admissions Advisor. Ask me anything in plain English or launch the 4-step AI Matchmaker!",
      recs: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [quizIdx, setQuizIdx] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  async function handleSend(textOverride) {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;
    if (!textOverride) setInput("");

    const userMsg = { id: `u-${Date.now()}`, role: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await api.chatAI(query, {});
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: res.reply,
          recs: res.recommendations || [],
          extractedFilters: res.extractedFilters,
          engine: res.source || res.engine,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: "assistant", text: `Oops: ${err.message}`, recs: [] },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function startQuiz() {
    setQuizIdx(0);
    setQuizAnswers({});
    setMessages((prev) => [
      ...prev,
      {
        id: `q-start-${Date.now()}`,
        role: "assistant",
        text: `Let's run the ML Matchmaker! ${QUIZ_STEPS[0].question}`,
        recs: [],
      },
    ]);
  }

  async function pickQuizOption(option) {
    const step = QUIZ_STEPS[quizIdx];
    const nextAnswers = { ...quizAnswers, [step.key]: option };
    setQuizAnswers(nextAnswers);
    setMessages((prev) => [...prev, { id: `u-q-${Date.now()}`, role: "user", text: option }]);

    const nextStepIdx = quizIdx + 1;
    if (nextStepIdx < QUIZ_STEPS.length) {
      setQuizIdx(nextStepIdx);
      setMessages((prev) => [
        ...prev,
        { id: `q-${nextStepIdx}`, role: "assistant", text: QUIZ_STEPS[nextStepIdx].question, recs: [] },
      ]);
    } else {
      setQuizIdx(null);
      setLoading(true);
      const feeMap = { "Up to ₹0.5L": 0.5, "Up to ₹1.5L": 1.5, "Up to ₹2.5L": 2.5, "No Limit": 99 };
      const prioMap = {
        "Tech & AI Labs": ["tech"],
        Placements: ["placement"],
        "Sports & Campus": ["sports", "campus"],
        "Cultural & Arts": ["arts"],
      };
      const prefs = {
        schoolType: nextAnswers.schoolType === "All" ? "" : nextAnswers.schoolType,
        board: nextAnswers.board === "Any" ? "" : nextAnswers.board,
        maxFeeLakhs: feeMap[nextAnswers.maxFeeLakhs] || 99,
        priorities: prioMap[nextAnswers.priorities] || [],
        queryText: `${nextAnswers.schoolType} ${nextAnswers.board} ${nextAnswers.priorities}`,
        topK: 3,
      };
      try {
        const res = await api.recommendAI(prefs);
        setMessages((prev) => [
          ...prev,
          {
            id: `q-res-${Date.now()}`,
            role: "assistant",
            text: "Profile analyzed! Here are your top ML-scored school matches:",
            recs: res.recommendations || [],
            extractedFilters: prefs,
            engine: res.source || res.engine,
          },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          { id: `q-err-${Date.now()}`, role: "assistant", text: err.message, recs: [] },
        ]);
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-linear-to-r from-[#0c2240] via-[#153969] to-[#1e4d88] text-white font-bold text-sm shadow-xl shadow-slate-900/30 border border-amber-400/30 hover:scale-105 transition cursor-pointer"
        >
          <Bot className="w-5 h-5 text-amber-300" />
          <span>Ask Nova AI</span>
          <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping" />
        </button>
      )}

      {open && (
        <div className="fixed bottom-4 right-4 z-50 w-[min(410px,calc(100vw-2rem))] h-[min(600px,82vh)] bg-white dark:bg-[#101e33] rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 bg-linear-to-r from-[#0c2240] via-[#153969] to-[#1e4d88] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm flex items-center gap-1.5">
                  Nova AI Counselor
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/20 font-semibold">ML</span>
                </div>
                <div className="text-[11px] text-white/80">TF-IDF + Multi-Factor Recommender</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={startQuiz}
                title="Start 4-step guided matchmaker"
                className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <SlidersHorizontal className="w-3 h-3" />
                Quiz
              </button>
              <button
                onClick={() => {
                  setQuizIdx(null);
                  setMessages([messages[0]]);
                }}
                title="Reset chat"
                className="p-1.5 rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/20 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-slate-950/40">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white rounded-br-sm"
                      : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm shadow-xs"
                  }`}
                >
                  {m.text}
                </div>

                {m.recs && m.recs.length > 0 && (
                  <div className="w-full space-y-2 mt-2">
                    {m.recs.map(({ school, matchPercent, breakdown }) => (
                      <div
                        key={school._id}
                        className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-xs text-slate-900 dark:text-white">{school.name}</div>
                            <div className="text-[11px] text-slate-500">
                              {school.city} · {school.boards.join("/")} · ₹{school.fees.annualTuitionLakhs}L/yr
                            </div>
                          </div>
                          <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold flex items-center gap-0.5">
                            <Sparkles className="w-3 h-3" /> {matchPercent}%
                          </span>
                        </div>

                        {breakdown && (
                          <div className="grid grid-cols-3 gap-1.5 mt-2 text-[10px] text-slate-500">
                            <div>Budget: <strong>{breakdown.budgetFit}%</strong></div>
                            <div>Board: <strong>{breakdown.curriculumFit}%</strong></div>
                            <div>Campus: <strong>{breakdown.facilityFit}%</strong></div>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2 mt-2">
                          <button
                            onClick={() => onViewSchool(school)}
                            className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                          >
                            Details & Points <ArrowUpRight className="w-3 h-3" />
                          </button>
                          {school.websiteUrl && (
                            <a
                              href={school.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                            >
                              Official Site <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}

                    {m.extractedFilters && onApplyFilters && (
                      <button
                        onClick={() => {
                          onApplyFilters(m.extractedFilters);
                          setOpen(false);
                        }}
                        className="w-full py-1.5 rounded-xl text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 cursor-pointer"
                      >
                        Sync These Matches to Main Grid
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="text-xs text-slate-400 italic px-2">Nova is running ML similarity scoring...</div>
            )}
          </div>

          {/* Quiz Options or Quick Prompts */}
          <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap gap-1.5">
            {quizIdx !== null
              ? QUIZ_STEPS[quizIdx].options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => pickQuizOption(opt)}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    {opt}
                  </button>
                ))
              : QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    onClick={() => handleSend(qp)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-600 cursor-pointer truncate max-w-full"
                  >
                    {qp}
                  </button>
                ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2 bg-white dark:bg-slate-900"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask: Commerce in Vile Parle under ₹0.6L..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-xs sm:text-sm outline-none focus:border-[#153b6e]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-3.5 py-2 rounded-xl bg-[#153b6e] hover:bg-[#0f2847] text-white disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
