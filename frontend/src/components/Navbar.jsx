import React from "react";
import {
  Compass,
  Sparkles,
  Scale,
  FileCheck2,
  Heart,
  Sun,
  Moon,
  LogIn,
  LogOut,
  ShoppingBag,
} from "lucide-react";

export default function Navbar({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  user,
  onOpenAuth,
  onLogout,
  shortlistCount,
  compareCount,
  cartCount,
  onOpenCart,
}) {
  const navItems = [
    { id: "discover", label: "Discover", icon: Compass },
    { id: "matchmaker", label: "AI Matchmaker", icon: Sparkles },
    { id: "tracker", label: "Admissions Tracker", icon: FileCheck2 },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 dark:border-slate-800 bg-[#f8f6f0]/95 dark:bg-[#091322]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button
          onClick={() => setActiveTab("discover")}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-linear-to-br from-[#0f2847] via-[#1b467d] to-amber-600 text-white flex items-center justify-center shadow-md shadow-slate-900/20 group-hover:scale-105 transition">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-bold text-lg tracking-tight text-[#0f2847] dark:text-white block leading-none">
              EduCompass
            </span>
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Mumbai Suburban Colleges
            </span>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-1 bg-slate-200/70 dark:bg-[#101e33] p-1 rounded-xl border border-slate-300/70 dark:border-slate-700/80">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  active
                    ? "bg-white dark:bg-[#193052] text-[#0f2847] dark:text-amber-300 shadow-sm"
                    : "text-slate-700 dark:text-slate-300 hover:text-[#0f2847] dark:hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("discover")}
            title="Shortlisted schools"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>{shortlistCount}</span>
          </button>

          {compareCount > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              <Scale className="w-3.5 h-3.5" />
              {compareCount}/3
            </span>
          )}

          <button
            onClick={onOpenCart}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#153b6e] hover:bg-[#0f2847] text-white shadow-sm shadow-slate-900/20 transition cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Apply ({cartCount})</span>
          </button>

          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 pl-1">
              <div className="hidden lg:block text-right">
                <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                  {user.name}
                </div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                  JWT Verified Parent
                </div>
              </div>
              <button
                onClick={onLogout}
                title="Sign out"
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex md:hidden border-t border-slate-200/70 dark:border-slate-800 px-3 py-1.5 justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                active
                  ? "bg-[#e9eff8] dark:bg-[#193052] text-[#0f2847] dark:text-amber-300"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
