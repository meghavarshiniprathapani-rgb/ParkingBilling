import React, { useState, useEffect } from "react";
import {
  ParkingCircle,
  Moon,
  Sun,
  Car,
  Clock,
  Coins,
  CalendarDays,
  AlertTriangle,
  FileWarning,
  RefreshCw,
  Play,
  CheckCircle2,
  Building2,
  ChevronRight,
  Info
} from "lucide-react";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface BillingResults {
  totalDurationStr: string;
  totalMinutes: number;
  billableMinutes: number;
  billableHours: number;
  fullDayCharges: number;
  remainingCharges: number;
  totalFee: number;
}

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [isLostTicket, setIsLostTicket] = useState(false);
  const [entryDate, setEntryDate] = useState("2026-07-03");
  const [entryTime, setEntryTime] = useState("09:30");
  const [exitDate, setExitDate] = useState("2026-07-03");
  const [exitTime, setExitTime] = useState("18:45");
  const [calculated, setCalculated] = useState(false);
  
  // Validation errors
  const [entryError, setEntryError] = useState("");
  const [exitError, setExitError] = useState("");
  const [dateRangeError, setDateRangeError] = useState("");

  // Loading state
  const [loading, setLoading] = useState(false);

  // Toasts list
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Calculation Results
  const [results, setResults] = useState<BillingResults | null>(null);

  // Sync dark mode class with HTML tag
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const showToast = (message: string, type: "success" | "error" | "info") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    // Reset errors
    setEntryError("");
    setExitError("");
    setDateRangeError("");

    let hasError = false;

    // 1. Validation
    if (!isLostTicket) {
      if (!entryDate || !entryTime) {
        setEntryError("Entry date and time are required.");
        hasError = true;
      }
      if (!exitDate || !exitTime) {
        setExitError("Exit date and time are required.");
        hasError = true;
      }

      if (!hasError) {
        const entryStr = `${entryDate}T${entryTime}`;
        const exitStr = `${exitDate}T${exitTime}`;
        const entryVal = new Date(entryStr);
        const exitVal = new Date(exitStr);

        if (isNaN(entryVal.getTime())) {
          setEntryError("Invalid entry timestamp.");
          hasError = true;
        }
        if (isNaN(exitVal.getTime())) {
          setExitError("Invalid exit timestamp.");
          hasError = true;
        }

        if (!hasError && exitVal <= entryVal) {
          setDateRangeError("Exit time must be chronologically after entry time.");
          hasError = true;
        }
      }
    }

    if (hasError) {
      showToast("Please correct the invalid input fields.", "error");
      return;
    }

    // Trigger loading spinner simulation
    setLoading(true);
    setCalculated(false);

    setTimeout(() => {
      setLoading(false);
      setCalculated(true);

      if (isLostTicket) {
        setResults({
          totalDurationStr: "N/A (Ticket Lost)",
          totalMinutes: 0,
          billableMinutes: 0,
          billableHours: 0,
          fullDayCharges: 0,
          remainingCharges: 0,
          totalFee: 1000.0
        });
        showToast("Lost ticket penalty applied successfully.", "success");
      } else {
        const entryStr = `${entryDate}T${entryTime}`;
        const exitStr = `${exitDate}T${exitTime}`;
        const entryVal = new Date(entryStr);
        const exitVal = new Date(exitStr);

        const diffMs = exitVal.getTime() - entryVal.getTime();
        const totalMinutes = Math.floor(diffMs / 60000);

        // Format duration nicely
        const days = Math.floor(totalMinutes / 1440);
        const hours = Math.floor((totalMinutes % 1440) / 60);
        const mins = totalMinutes % 60;
        let durationParts = [];
        if (days > 0) durationParts.push(`${days} day${days > 1 ? "s" : ""}`);
        if (hours > 0) durationParts.push(`${hours} hour${hours > 1 ? "s" : ""}`);
        if (mins > 0 || durationParts.length === 0) durationParts.push(`${mins} minute${mins > 1 ? "s" : ""}`);
        const totalDurationStr = durationParts.join(", ");

        if (totalMinutes <= 15) {
          setResults({
            totalDurationStr,
            totalMinutes,
            billableMinutes: 0,
            billableHours: 0,
            fullDayCharges: 0,
            remainingCharges: 0,
            totalFee: 0.0
          });
          showToast("Duration is within grace period. Free parking applied.", "success");
        } else {
          const billableMinutes = totalMinutes - 15;
          const fullDays = Math.floor(billableMinutes / 1440);
          const remainingMinutes = billableMinutes % 1440;
          const billableHours = Math.ceil(remainingMinutes / 60.0);

          let remainingFee = billableHours * 50.0;
          if (remainingFee > 500.0) {
            remainingFee = 500.0;
          }
          const totalFee = (fullDays * 500.0) + remainingFee;

          setResults({
            totalDurationStr,
            totalMinutes,
            billableMinutes,
            billableHours,
            fullDayCharges: fullDays * 500.0,
            remainingCharges: remainingFee,
            totalFee
          });
          showToast("Parking fee calculated successfully.", "success");
        }
      }
    }, 850);
  };

  const handleReset = () => {
    setIsLostTicket(false);
    setEntryDate("2026-07-03");
    setEntryTime("09:30");
    setExitDate("2026-07-03");
    setExitTime("18:45");
    setEntryError("");
    setExitError("");
    setDateRangeError("");
    setCalculated(false);
    setResults(null);
    showToast("Application fields have been reset.", "info");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300 pb-20 relative">
      
      {/* 1. Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 dark:bg-blue-500 p-2.5 rounded-xl text-white shadow-md shadow-blue-500/20 transform hover:scale-105 transition-transform">
              <ParkingCircle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center">
                Smart Parking
                <span className="ml-1.5 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
                  Engine V1.0
                </span>
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">
                Public Sector & Government | Smart City Mobility
              </p>
            </div>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-500 dark:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        
        {/* 2. Hero Section */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/30 dark:shadow-none p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8 transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/40 via-transparent to-emerald-50/20 dark:from-blue-950/10 dark:to-transparent pointer-events-none" />
          <div className="space-y-4 max-w-xl relative z-10">
            <div className="inline-flex items-center space-x-1.5 bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 px-3 py-1 rounded-full text-[11px] font-semibold text-blue-700 dark:text-blue-300">
              <Building2 className="h-3.5 w-3.5" />
              <span>Municipal Mobility Standard</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
              Smart Parking <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-400">
                Billing System
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg">
              Calculate parking charges accurately using hourly billing, grace period, daily caps, lost ticket penalties, and multi-day billing.
            </p>
          </div>

          {/* Parking Illustration */}
          <div className="w-full max-w-[340px] md:max-w-[400px] flex-shrink-0 relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-emerald-400 rounded-2xl blur opacity-15 dark:opacity-30 animate-pulse" />
            <div className="bg-slate-100 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl p-6 relative overflow-hidden flex flex-col items-center">
              <svg viewBox="0 0 300 180" className="w-full h-auto text-slate-400 dark:text-slate-500">
                <rect x="20" y="140" width="260" height="10" rx="3" className="fill-slate-300 dark:fill-slate-700" />
                <rect x="50" y="60" width="30" height="80" rx="4" className="fill-blue-600 dark:fill-blue-500" />
                <rect x="55" y="70" width="20" height="20" rx="2" className="fill-slate-900" />
                <circle cx="65" cy="80" r="4" className="fill-emerald-400 animate-pulse" />
                <g className="origin-[65px_100px] rotate-[0deg] transition-transform duration-1000">
                  <rect x="75" y="96" width="160" height="8" rx="2" className="fill-amber-500" />
                  <rect x="90" y="96" width="15" height="8" className="fill-white" />
                  <rect x="120" y="96" width="15" height="8" className="fill-white" />
                  <rect x="150" y="96" width="15" height="8" className="fill-white" />
                  <rect x="180" y="96" width="15" height="8" className="fill-white" />
                  <rect x="210" y="96" width="15" height="8" className="fill-white" />
                </g>
                <g className="translate-x-[20px] transition-transform duration-1000">
                  <path d="M 120,130 H 220 V 110 H 200 L 180,90 H 140 L 120,110 Z" className="fill-emerald-500 dark:fill-emerald-600" />
                  <circle cx="150" cy="130" r="12" className="fill-slate-900" />
                  <circle cx="150" cy="130" r="6" className="fill-slate-400" />
                  <circle cx="190" cy="130" r="12" className="fill-slate-900" />
                  <circle cx="190" cy="130" r="6" className="fill-slate-400" />
                  <rect x="145" y="95" width="30" height="15" className="fill-blue-100 dark:fill-blue-900/60" />
                </g>
              </svg>
              <div className="mt-4 flex items-center space-x-2 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Gate Active: License OCR Enabled</span>
              </div>
            </div>
          </div>
        </section>

        {/* Form and Summary Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Input Panel & Rules */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            
            {/* 3. Parking Details Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-lg shadow-slate-200/20 dark:shadow-none p-6 sm:p-8 space-y-6 flex-grow">
              <div className="flex items-center space-x-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="bg-blue-100 dark:bg-blue-950 p-2.5 rounded-xl text-blue-600 dark:text-blue-400">
                  <Car className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Parking Log Entry</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Input timestamp credentials to query billing receipt</p>
                </div>
              </div>

              <form onSubmit={handleCalculate} className="space-y-6">
                
                {/* Lost Ticket Switch */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl transition-all">
                  <div className="flex items-center space-x-3">
                    <FileWarning className="h-5 w-5 text-amber-500" />
                    <div>
                      <label htmlFor="lost-ticket" className="block text-sm font-semibold text-slate-900 dark:text-white cursor-pointer">
                        Lost Ticket Penalty
                      </label>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block font-normal">
                        Bypasses duration and applies ₹1000 charge
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    id="lost-ticket"
                    onClick={() => {
                      setIsLostTicket(!isLostTicket);
                      setEntryError("");
                      setExitError("");
                      setDateRangeError("");
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                      isLostTicket ? "bg-amber-500" : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                        isLostTicket ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Date / Time Inputs Container */}
                <div className={`grid grid-cols-1 sm:grid-cols-2 gap-6 transition-opacity duration-300 ${isLostTicket ? "opacity-30 pointer-events-none" : "opacity-100"}`}>
                  
                  {/* Entry Group */}
                  <div className="space-y-4 bg-slate-50/60 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                    <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 tracking-wider uppercase flex items-center space-x-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                      <span>Check-In Coordinates</span>
                    </h4>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Entry Date</label>
                      <input
                        type="date"
                        value={entryDate}
                        onChange={(e) => {
                          setEntryDate(e.target.value);
                          setEntryError("");
                          setDateRangeError("");
                        }}
                        disabled={isLostTicket}
                        className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all dark:text-white ${
                          entryError ? "border-rose-500 focus:ring-rose-500/30" : "border-slate-200 dark:border-slate-800"
                        }`}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Entry Time</label>
                      <input
                        type="time"
                        value={entryTime}
                        onChange={(e) => {
                          setEntryTime(e.target.value);
                          setEntryError("");
                          setDateRangeError("");
                        }}
                        disabled={isLostTicket}
                        className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all dark:text-white ${
                          entryError ? "border-rose-500 focus:ring-rose-500/30" : "border-slate-200 dark:border-slate-800"
                        }`}
                      />
                    </div>
                    {entryError && <p className="text-rose-500 text-[11px] font-medium">{entryError}</p>}
                  </div>

                  {/* Exit Group */}
                  <div className="space-y-4 bg-slate-50/60 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                    <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase flex items-center space-x-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                      <span>Check-Out Coordinates</span>
                    </h4>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Exit Date</label>
                      <input
                        type="date"
                        value={exitDate}
                        onChange={(e) => {
                          setExitDate(e.target.value);
                          setExitError("");
                          setDateRangeError("");
                        }}
                        disabled={isLostTicket}
                        className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all dark:text-white ${
                          exitError ? "border-rose-500 focus:ring-rose-500/30" : "border-slate-200 dark:border-slate-800"
                        }`}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Exit Time</label>
                      <input
                        type="time"
                        value={exitTime}
                        onChange={(e) => {
                          setExitTime(e.target.value);
                          setExitError("");
                          setDateRangeError("");
                        }}
                        disabled={isLostTicket}
                        className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all dark:text-white ${
                          exitError ? "border-rose-500 focus:ring-rose-500/30" : "border-slate-200 dark:border-slate-800"
                        }`}
                      />
                    </div>
                    {exitError && <p className="text-rose-500 text-[11px] font-medium">{exitError}</p>}
                  </div>

                </div>

                {/* Date range validation warning banner */}
                {dateRangeError && (
                  <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-150 dark:border-rose-900/60 rounded-xl text-rose-800 dark:text-rose-200 text-xs font-medium flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                    <span>{dateRangeError}</span>
                  </div>
                )}

                {/* Form Buttons */}
                <div className="flex gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 inline-flex justify-center items-center px-5 py-3 rounded-xl bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white font-semibold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none"
                  >
                    {loading ? (
                      <span className="flex items-center space-x-2">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>Querying tariff...</span>
                      </span>
                    ) : (
                      <>
                        <Play className="h-4.5 w-4.5 mr-2 fill-current" />
                        Calculate Fee
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 font-semibold text-sm transition-all flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-slate-500/30"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Reset</span>
                  </button>
                </div>

              </form>
            </div>

            {/* 5. Parking Billing Rules Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-lg shadow-slate-200/10 dark:shadow-none p-6 sm:p-8 space-y-6">
              <div className="flex items-center space-x-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="bg-emerald-100 dark:bg-emerald-950 p-2.5 rounded-xl text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Regulatory Tariff Guidelines</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Official billing schedules mandated by Municipal Board</p>
                </div>
              </div>

              <ul className="space-y-3">
                {[
                  "First 15 minutes are free (Grace Period).",
                  "Every started hour is charged.",
                  "Partial hours are rounded upward using round-up rules.",
                  "Maximum daily charge (Daily Cap) of ₹500 applies every 24 hours.",
                  "Lost ticket incurs a fixed ₹1000 penalty.",
                  "Multi-day parking is billed as capped days plus remaining hours."
                ].map((rule, idx) => (
                  <li key={idx} className="flex items-start space-x-2.5 text-sm text-slate-600 dark:text-slate-400">
                    <ChevronRight className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Right Column: 4. Billing Summary Card */}
          <div className="lg:col-span-5 flex">
            <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl shadow-slate-200/30 dark:shadow-none p-6 sm:p-8 space-y-6 relative overflow-hidden flex flex-col justify-between">
              
              <div className="absolute -top-16 -right-16 w-32 h-32 rounded-full bg-blue-500/10 dark:bg-blue-500/5 blur-3xl pointer-events-none" />

              <div className="space-y-6 flex-grow">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center">
                    Billing Invoice
                  </h3>
                  <span className={`px-2.5 py-1 text-[11px] rounded-full font-bold border transition-colors ${
                    calculated 
                      ? "bg-blue-100 dark:bg-blue-950 border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
                  }`}>
                    {calculated ? "Invoice Rendered" : "Estimate Only"}
                  </span>
                </div>

                {/* Details Breakdown */}
                <div className="space-y-4">
                  
                  {/* Durations */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Durations</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Total Duration</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {calculated && results ? results.totalDurationStr : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Billable Minutes</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {calculated && results ? (isLostTicket ? "N/A" : `${results.billableMinutes} mins`) : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Billable Hours</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {calculated && results ? (isLostTicket ? "N/A" : `${results.billableHours} hrs`) : "—"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-100 dark:border-slate-800" />

                  {/* Config & Rates */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tariff Rules</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Hourly Rate</span>
                        <span className="font-semibold text-slate-900 dark:text-white">₹50</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Grace Period</span>
                        <span className="font-semibold text-slate-900 dark:text-white">15 minutes</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Daily Cap</span>
                        <span className="font-semibold text-slate-900 dark:text-white">₹500</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Lost Ticket Penalty</span>
                        <span className="font-semibold text-slate-900 dark:text-white">₹1000</span>
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-100 dark:border-slate-800" />

                  {/* Calculations */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Breakdown</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Full Day Charges</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {calculated && results ? (isLostTicket ? "N/A" : `₹${results.fullDayCharges}`) : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Remaining Charges</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {calculated && results ? (isLostTicket ? "N/A" : `₹${results.remainingCharges}`) : "—"}
                        </span>
                      </div>
                      {isLostTicket && (
                        <div className="flex justify-between text-amber-600 dark:text-amber-400">
                          <span className="font-medium flex items-center gap-1">
                            <Info className="h-3.5 w-3.5" />
                            Lost Penalty Charge
                          </span>
                          <span className="font-semibold">₹1000</span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>

              {/* Total Card */}
              <div className={`mt-8 bg-slate-50 dark:bg-slate-950 border p-5 rounded-2xl space-y-2 text-center transition-all ${
                calculated 
                  ? "border-emerald-500/40 dark:border-emerald-500/20 shadow-md shadow-emerald-500/5 ring-1 ring-emerald-500/20" 
                  : "border-slate-200/60 dark:border-slate-850"
              }`}>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Final Parking Fee
                </span>
                <div className={`text-3xl sm:text-4xl font-extrabold tracking-tight transition-all duration-300 ${
                  calculated 
                    ? "text-emerald-600 dark:text-emerald-400 scale-105" 
                    : "text-blue-600 dark:text-blue-400"
                }`}>
                  {calculated && results ? `₹${results.totalFee.toFixed(2)}` : "—"}
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                  Inclusive of SGST, CGST, and municipal green cess.
                </p>
              </div>

            </div>
          </div>

        </section>

        {/* 6. Feature Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Grace Period",
              desc: "15 minutes free stay interval for quick drop-offs and drive-throughs.",
              icon: Clock,
              color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-100 dark:border-emerald-900"
            },
            {
              title: "Hourly Billing",
              desc: "Rounded up hourly metrics ensure transparency and clean calculations.",
              icon: Coins,
              color: "text-blue-500 bg-blue-50 dark:bg-blue-950/40 border-blue-100 dark:border-blue-900"
            },
            {
              title: "Daily Cap",
              desc: "Tariff limits protect consumers by capping hourly charges every 24 hours.",
              icon: CalendarDays,
              color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-100 dark:border-indigo-900"
            },
            {
              title: "Lost Ticket Penalty",
              desc: "Standard flat rates safeguard operations against missing documentation.",
              icon: AlertTriangle,
              color: "text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-100 dark:border-amber-900"
            }
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-md shadow-slate-200/10 dark:shadow-none hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-700 transition-all transform hover:-translate-y-1 duration-300"
              >
                <div className={`inline-flex p-3 rounded-xl border ${feat.color} mb-4`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-base text-slate-900 dark:text-white mb-2">{feat.title}</h4>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </section>

      </main>

      {/* 7. Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 py-8 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Smart Parking Hourly Billing Engine © 2026
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Designed for Smart City Mobility | Municipal ICT Integration Platform
          </p>
        </div>
      </footer>

      {/* Toasts Notifications Area */}
      <div className="fixed bottom-5 right-5 z-50 space-y-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center space-x-3 px-4 py-3 rounded-xl border shadow-lg transform translate-y-0 transition-all duration-300 animate-slide-in ${
              toast.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-250"
                : toast.type === "error"
                ? "bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-250"
                : "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-250"
            }`}
          >
            {toast.type === "success" && <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" />}
            {toast.type === "error" && <AlertTriangle className="h-5 w-5 text-rose-500 flex-shrink-0" />}
            {toast.type === "info" && <Info className="h-5 w-5 text-blue-500 flex-shrink-0" />}
            <span className="text-xs sm:text-sm font-semibold">{toast.message}</span>
          </div>
        ))}
      </div>

    </div>
  );
}

export default App;
