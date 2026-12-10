import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Sparkles,
  Scale,
  PhoneCall,
  CheckCircle2,
  ShieldCheck,
  GraduationCap,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";
import { api, setToken } from "./api/client";
import Navbar from "./components/Navbar";
import SchoolCard from "./components/SchoolCard";
import SchoolDetailModal from "./components/SchoolDetailModal";
import CompareModal from "./components/CompareModal";
import AIChatWidget from "./components/AIChatWidget";
import AIMatchmakerView from "./components/AIMatchmakerView";
import CommonApplicationModal from "./components/CommonApplicationModal";
import AdmissionsTrackerView from "./components/AdmissionsTrackerView";
import AuthModal from "./components/AuthModal";

export default function App() {
  const [activeTab, setActiveTab] = useState("discover");
  const [darkMode, setDarkMode] = useState(false);

  // Data state
  const [schools, setSchools] = useState([]);
  const [facets, setFacets] = useState({ cities: [], boards: [] });
  const [loadingSchools, setLoadingSchools] = useState(true);

  // Filters
  const [filters, setFilters] = useState({
    type: "All",
    q: "",
    city: "All",
    board: "All",
    maxFee: "99",
    status: "All",
    sort: "rating",
  });

  // User, Shortlist, Compare, CAF Cart
  const [user, setUser] = useState(null);
  const [guestShortlist, setGuestShortlist] = useState([]);
  const [shortlistError, setShortlistError] = useState("");
  const [compareIds, setCompareIds] = useState([]);
  const [cartIds, setCartIds] = useState([]);
  const [applications, setApplications] = useState([]);
  const [mlScores, setMlScores] = useState({});

  // Modals & Chat
  const [detailSchool, setDetailSchool] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // Free Counseling Form
  const [counseling, setCounseling] = useState({
    parentName: "",
    phone: "",
    city: "Vile Parle",
    targetClass: "FYJC (11th) / UG",
  });
  const [counselingStatus, setCounselingStatus] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  // Initial load: schools and current JWT session
  useEffect(() => {
    api
      .me()
      .then((res) => {
        setUser(res.user);
        return api.getApplications();
      })
      .then((res) => setApplications(res.applications || []))
      .catch(() => {});
  }, []);

  // Fetch filtered schools from REST API
  useEffect(() => {
    setLoadingSchools(true);
    api
      .getSchools(filters)
      .then((data) => {
        setSchools(data.schools || []);
        if (data.facets) setFacets(data.facets);
      })
      .catch(() => {})
      .finally(() => setLoadingSchools(false));
  }, [filters]);

  // Compute subtle ML fit score badges on discovery cards based on user child profile or current filter context
  useEffect(() => {
    if (schools.length === 0) return;
    api
      .recommendAI({
        city: filters.city === "All" ? user?.city || "" : filters.city,
        board: filters.board === "All" ? user?.childProfile?.preferredBoard || "" : filters.board,
        schoolType: filters.type === "All" ? "" : filters.type,
        maxFeeLakhs: filters.maxFee === "99" ? user?.childProfile?.annualBudgetLakhs || 5 : Number(filters.maxFee),
        topK: 20,
      })
      .then((res) => {
        const map = {};
        (res.recommendations || []).forEach((r) => {
          map[r.school._id] = r.matchPercent;
        });
        setMlScores(map);
      })
      .catch(() => {});
  }, [schools.length, filters.city, filters.board, filters.type, filters.maxFee, user]);

  const shortlist = user ? user.shortlist || [] : guestShortlist;

  async function handleToggleShortlist(schoolId) {
    setShortlistError("");
    if (!user) {
      setGuestShortlist((prev) =>
        prev.includes(schoolId) ? prev.filter((id) => id !== schoolId) : [...prev, schoolId]
      );
      return;
    }

    const previousShortlist = user.shortlist || [];
    const nextShortlist = previousShortlist.includes(schoolId)
      ? previousShortlist.filter((id) => id !== schoolId)
      : [...previousShortlist, schoolId];
    setUser((currentUser) =>
      currentUser ? { ...currentUser, shortlist: nextShortlist } : currentUser
    );

    try {
      const res = await api.toggleShortlist(schoolId);
      setUser((currentUser) =>
        currentUser ? { ...currentUser, shortlist: res.shortlist } : currentUser
      );
    } catch (err) {
      setUser((currentUser) =>
        currentUser ? { ...currentUser, shortlist: previousShortlist } : currentUser
      );
      setShortlistError(err.message);
    }
  }

  function handleToggleCompare(schoolId) {
    setCompareIds((prev) => {
      if (prev.includes(schoolId)) return prev.filter((id) => id !== schoolId);
      if (prev.length >= 3) return prev;
      return [...prev, schoolId];
    });
  }

  function handleToggleCart(schoolId) {
    setCartIds((prev) =>
      prev.includes(schoolId) ? prev.filter((id) => id !== schoolId) : [...prev, schoolId]
    );
  }

  async function handleAuthSuccess(loggedInUser) {
    setUser(loggedInUser);
    try {
      const res = await api.getApplications();
      setApplications(res.applications || []);
    } catch {}
  }

  async function handleLogout() {
    await api.logout().catch(() => {});
    setToken("");
    setUser(null);
    setApplications([]);
  }

  async function handleAdvanceStage(appId, schoolId, currentStatus) {
    try {
      const res = await api.advanceApplicationStage(appId, { schoolId, currentStatus });
      setApplications((prev) => prev.map((a) => (a._id === appId ? res.application : a)));
    } catch {}
  }

  async function submitCounseling(e) {
    e.preventDefault();
    setCounselingStatus("");
    try {
      const res = await api.requestCounseling(counseling);
      setCounselingStatus(res.message);
      setCounseling({ parentName: "", phone: "", city: "Vile Parle", targetClass: "FYJC (11th) / UG" });
    } catch (err) {
      setCounselingStatus(err.message);
    }
  }

  const compareSchools = useMemo(
    () => schools.filter((s) => compareIds.includes(s._id)),
    [schools, compareIds]
  );

  const cartSchools = useMemo(
    () => schools.filter((s) => cartIds.includes(s._id)),
    [schools, cartIds]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
        shortlistCount={shortlist.length}
        compareCount={compareIds.length}
        cartCount={cartIds.length}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 pb-24">
        {shortlistError && (
          <div
            role="alert"
            className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 text-sm text-rose-600 dark:text-rose-400"
          >
            Could not update your shortlist: {shortlistError}
          </div>
        )}
        {activeTab === "discover" && (
          <>
            {/* Unique Editorial Hero */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-6">
              <div className="relative overflow-hidden rounded-4xl bg-linear-to-br from-[#0c2240] via-[#153969] to-[#1e4d88] text-white p-7 sm:p-11 border border-amber-400/25 shadow-2xl">
                <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
                <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-sky-400/15 blur-3xl pointer-events-none" />

                <div className="relative z-10 max-w-3xl space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-amber-300/35 text-xs font-semibold text-amber-200">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    Mumbai Suburban Colleges · Verified Official Links & 1-Click CAF
                  </div>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-white">
                    Your future starts at the{" "}
                    <span className="bg-linear-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent">
                      right college.
                    </span>
                  </h1>
                  <p className="text-sm sm:text-base text-slate-100 max-w-2xl leading-relaxed">
                    Discover Junior, Degree, Engineering & Autonomous colleges across Vile Parle, Andheri, Bandra,
                    Powai, Vidyavihar, Chembur, Kandivali, Malad, Borivali & Mulund — with official links and AI matching.
                  </p>

                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      onClick={() => setChatOpen(true)}
                      className="px-5 py-2.5 rounded-xl bg-linear-to-r from-amber-400 to-amber-300 text-[#0c2240] font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-amber-500/25 hover:brightness-105 transition cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" /> Ask Nova AI Matchmaker
                    </button>
                    <button
                      onClick={() => setActiveTab("matchmaker")}
                      className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold text-sm flex items-center gap-2 transition cursor-pointer"
                    >
                      <SlidersHorizontal className="w-4 h-4" /> Open Fit Studio
                    </button>
                  </div>
                </div>

                {/* Live Platform Strip */}
                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 mt-8 pt-6 border-t border-white/20 text-xs">
                  <div>
                    <div className="text-blue-100/85 font-medium">Mumbai Colleges</div>
                    <div className="text-lg font-extrabold text-white">{schools.length} Colleges</div>
                  </div>
                  <div>
                    <div className="text-blue-100/85 font-medium">Official College Links</div>
                    <div className="text-lg font-extrabold text-emerald-300">Direct Verified</div>
                  </div>
                  <div>
                    <div className="text-blue-100/85 font-medium">AI Recommender</div>
                    <div className="text-lg font-extrabold text-amber-300">TF-IDF + ML</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Filter & Search Bar */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
              <div className="bg-white dark:bg-[#101e33] rounded-2xl border border-slate-200 dark:border-slate-700/80 p-4 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Campus Type Tabs */}
                  <div className="inline-flex flex-wrap gap-1 bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl">
                    {["All", "Junior & Degree", "Engineering & Tech", "Deemed University"].map((t) => (
                      <button
                        key={t}
                        onClick={() => setFilters((f) => ({ ...f, type: t }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          filters.type === t
                            ? "bg-[#153b6e] text-white shadow-xs"
                            : "text-slate-700 dark:text-slate-200 hover:text-[#0f2847] dark:hover:text-white"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Showing <strong className="text-[#0f2847] dark:text-white">{schools.length}</strong> Mumbai colleges
                  </span>
                </div>

                {/* Search & Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                  <div className="lg:col-span-2 relative">
                    <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      value={filters.q}
                      onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
                      placeholder="Search Mithibai, SPIT, Andheri, B.Tech, BMS..."
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm outline-none focus:border-[#153b6e] dark:focus:border-amber-400"
                    />
                  </div>

                  <select
                    value={filters.city}
                    onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                  >
                    <option value="All">All Suburbs</option>
                    {facets.cities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  <select
                    value={filters.board}
                    onChange={(e) => setFilters((f) => ({ ...f, board: e.target.value }))}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                  >
                    <option value="All">All Streams</option>
                    {facets.boards.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>

                  <select
                    value={filters.maxFee}
                    onChange={(e) => setFilters((f) => ({ ...f, maxFee: e.target.value }))}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                  >
                    <option value="99">Any Annual Fee</option>
                    <option value="0.5">Up to ₹50k/yr</option>
                    <option value="1">Up to ₹1L/yr</option>
                    <option value="2">Up to ₹2L/yr</option>
                    <option value="3.5">Up to ₹3.5L/yr</option>
                  </select>

                  <select
                    value={filters.sort}
                    onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                  >
                    <option value="rating">Sort: Top Rated</option>
                    <option value="fee_asc">Fee: Low to High</option>
                    <option value="fee_desc">Fee: High to Low</option>
                    <option value="name">Name: A to Z</option>
                  </select>
                </div>
              </div>

              {/* Schools Grid */}
              {loadingSchools ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="h-80 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 animate-pulse" />
                  ))}
                </div>
              ) : schools.length === 0 ? (
                <div className="p-12 rounded-3xl bg-white dark:bg-[#101e33] border border-slate-200 dark:border-slate-700/80 text-center space-y-3">
                  <p className="text-sm text-slate-600 dark:text-slate-300">No colleges matched those exact filters.</p>
                  <button
                    onClick={() =>
                      setFilters({ type: "All", q: "", city: "All", board: "All", maxFee: "99", status: "All", sort: "rating" })
                    }
                    className="px-4 py-2 rounded-xl bg-[#153b6e] hover:bg-[#0f2847] text-white text-xs font-bold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {schools.map((school) => (
                    <SchoolCard
                      key={school._id}
                      school={school}
                      matchPercent={mlScores[school._id]}
                      isShortlisted={shortlist.includes(school._id)}
                      isCompared={compareIds.includes(school._id)}
                      inCart={cartIds.includes(school._id)}
                      onView={setDetailSchool}
                      onToggleShortlist={handleToggleShortlist}
                      onToggleCompare={handleToggleCompare}
                      onToggleCart={handleToggleCart}
                    />
                  ))}
                </div>
              )}

              {/* Free 1-on-1 Admissions Counseling Section */}
              <div className="mt-10 rounded-3xl bg-white dark:bg-[#101e33] border border-slate-200 dark:border-slate-700/80 p-6 sm:p-8 shadow-sm grid lg:grid-cols-5 gap-6 items-center">
                <div className="lg:col-span-2 space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    <PhoneCall className="w-3.5 h-3.5" /> Free 1-on-1 Expert Guidance
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#0f2847] dark:text-white">Need help shortlisting?</h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    Book a free callback with an EduCompass admissions advisor for cut-off checks, fee waivers,
                    and interview prep.
                  </p>
                </div>

                <form onSubmit={submitCounseling} className="lg:col-span-3 grid sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={counseling.parentName}
                    onChange={(e) => setCounseling({ ...counseling, parentName: e.target.value })}
                    placeholder="Parent / Student full name"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm"
                  />
                  <input
                    required
                    value={counseling.phone}
                    onChange={(e) => setCounseling({ ...counseling, phone: e.target.value })}
                    placeholder="Phone (+91...)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-sm"
                  />
                  <select
                    value={counseling.city}
                    onChange={(e) => setCounseling({ ...counseling, city: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                  >
                    {["Vile Parle", "Andheri", "Bandra", "Powai", "Vidyavihar", "Chembur", "Kandivali", "Malad", "Borivali", "Mulund"].map(
                      (c) => (
                        <option key={c} value={c}>{c}</option>
                      )
                    )}
                  </select>
                  <select
                    value={counseling.targetClass}
                    onChange={(e) => setCounseling({ ...counseling, targetClass: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                  >
                    {["FYJC (11th) / UG", "B.Com / BMS / BAF", "B.Sc / IT / CS", "B.Tech / MHT-CET", "M.Sc / MBA"].map((cl) => (
                      <option key={cl} value={cl}>{cl}</option>
                    ))}
                  </select>
                  <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                      {counselingStatus && <CheckCircle2 className="w-4 h-4" />}
                      {counselingStatus}
                    </span>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#153b6e] hover:bg-[#0f2847] text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      Book Free Counseling <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            </section>
          </>
        )}

        {activeTab === "matchmaker" && (
          <AIMatchmakerView
            cities={facets.cities}
            boards={facets.boards}
            onViewSchool={setDetailSchool}
            onToggleCart={handleToggleCart}
            cartIds={cartIds}
          />
        )}

        {activeTab === "tracker" && (
          <AdmissionsTrackerView
            user={user}
            applications={applications}
            onAdvanceStage={handleAdvanceStage}
            onOpenAuth={() => setAuthOpen(true)}
            onGoDiscover={() => setActiveTab("discover")}
          />
        )}
      </main>

      {/* Sticky Compare Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-4 z-40 bg-slate-900 dark:bg-slate-800 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3">
          <Scale className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold">{compareIds.length}/3 schools selected</span>
          <button
            onClick={() => setCompareIds([])}
            className="text-xs text-slate-300 hover:text-white underline cursor-pointer"
          >
            Clear
          </button>
          <button
            onClick={() => setCompareOpen(true)}
            disabled={compareIds.length < 2}
            className="px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold disabled:opacity-50 cursor-pointer"
          >
            Compare Matrix
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#f8f6f0]/80 dark:bg-[#091322]/80 py-6 text-center text-xs text-slate-600 dark:text-slate-300">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 font-semibold text-[#0f2847] dark:text-white">
            <GraduationCap className="w-4 h-4 text-[#153b6e] dark:text-amber-400" />
            EduCompass · Mumbai Suburban College Portal
          </span>
          <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Verified Official College Admissions Directory
          </span>
        </div>
      </footer>

      <SchoolDetailModal
        school={detailSchool}
        inCart={detailSchool ? cartIds.includes(detailSchool._id) : false}
        onToggleCart={handleToggleCart}
        onClose={() => setDetailSchool(null)}
      />

      <CompareModal
        schools={compareOpen ? compareSchools : []}
        onClose={() => setCompareOpen(false)}
        onRemove={handleToggleCompare}
      />

      <CommonApplicationModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        selectedSchools={cartSchools}
        onRemoveSchool={handleToggleCart}
        onClearCart={() => setCartIds([])}
        user={user}
        onRequireAuth={() => setAuthOpen(true)}
        onApplicationSubmitted={(app) => {
          setApplications((prev) => [app, ...prev]);
          setActiveTab("tracker");
        }}
      />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onSuccess={handleAuthSuccess} />

      <AIChatWidget
        open={chatOpen}
        setOpen={setChatOpen}
        onViewSchool={(s) => setDetailSchool(s)}
        onApplyFilters={(extracted) => {
          setActiveTab("discover");
          setFilters((f) => ({
            ...f,
            city: extracted.city || "All",
            board: extracted.board || "All",
            type: extracted.schoolType || "All",
            maxFee: extracted.maxFeeLakhs < 99 ? String(extracted.maxFeeLakhs) : "99",
          }));
        }}
      />
    </div>
  );
}
