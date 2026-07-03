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
  Info,
  Check,
  Bike,
  Zap,
  Ticket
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
  hourlyRate: number;
  dailyCap: number;
  lostPenalty: number;
}

interface VehicleConfig {
  name: string;
  hourlyRate: number;
  dailyCap: number;
  lostPenalty: number;
  icon: React.ComponentType<any>;
  badgeColor: string;
}

const VEHICLE_CONFIGS: Record<string, VehicleConfig> = {
  "two-wheeler": {
    name: "Two-Wheeler",
    hourlyRate: 20.0,
    dailyCap: 200.0,
    lostPenalty: 500.0,
    icon: Bike,
    badgeColor: "bg-blue-500/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 border-blue-500/20"
  },
  "sedan": {
    name: "Sedan / Hatchback",
    hourlyRate: 50.0,
    dailyCap: 500.0,
    lostPenalty: 1000.0,
    icon: Car,
    badgeColor: "bg-indigo-500/10 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 border-indigo-500/20"
  },
  "suv": {
    name: "SUV / Commercial",
    hourlyRate: 80.0,
    dailyCap: 800.0,
    lostPenalty: 1500.0,
    icon: Car, // Will display standard car or we can scale it
    badgeColor: "bg-amber-500/10 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 border-amber-500/20"
  },
  "ev": {
    name: "Electric Vehicle (EV)",
    hourlyRate: 40.0,
    dailyCap: 400.0,
    lostPenalty: 800.0,
    icon: Zap,
    badgeColor: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-500/20"
  }
};

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [vehicleType, setVehicleType] = useState<"two-wheeler" | "sedan" | "suv" | "ev">("sedan");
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

  const computeBill = (
    isLost: boolean,
    vehicle: "two-wheeler" | "sedan" | "suv" | "ev",
    eDate: string,
    eTime: string,
    xDate: string,
    xTime: string
  ): BillingResults | null => {
    const config = VEHICLE_CONFIGS[vehicle];
    if (isLost) {
      return {
        totalDurationStr: "N/A (Ticket Lost)",
        totalMinutes: 0,
        billableMinutes: 0,
        billableHours: 0,
        fullDayCharges: 0,
        remainingCharges: 0,
        totalFee: config.lostPenalty,
        hourlyRate: config.hourlyRate,
        dailyCap: config.dailyCap,
        lostPenalty: config.lostPenalty
      };
    }

    const entryStr = `${eDate}T${eTime}`;
    const exitStr = `${xDate}T${xTime}`;
    const entryVal = new Date(entryStr);
    const exitVal = new Date(exitStr);

    if (isNaN(entryVal.getTime()) || isNaN(exitVal.getTime()) || exitVal <= entryVal) {
      return null;
    }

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
      return {
        totalDurationStr,
        totalMinutes,
        billableMinutes: 0,
        billableHours: 0,
        fullDayCharges: 0,
        remainingCharges: 0,
        totalFee: 0.0,
        hourlyRate: config.hourlyRate,
        dailyCap: config.dailyCap,
        lostPenalty: config.lostPenalty
      };
    }

    const billableMinutes = totalMinutes - 15;
    const fullDays = Math.floor(billableMinutes / 1440);
    const remainingMinutes = billableMinutes % 1440;
    const billableHours = Math.ceil(remainingMinutes / 60.0);

    let remainingFee = billableHours * config.hourlyRate;
    if (remainingFee > config.dailyCap) {
      remainingFee = config.dailyCap;
    }
    const totalFee = (fullDays * config.dailyCap) + remainingFee;

    return {
      totalDurationStr,
      totalMinutes,
      billableMinutes,
      billableHours,
      fullDayCharges: fullDays * config.dailyCap,
      remainingCharges: remainingFee,
      totalFee,
      hourlyRate: config.hourlyRate,
      dailyCap: config.dailyCap,
      lostPenalty: config.lostPenalty
    };
  };

  const handleCalculate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    // Reset errors
    setEntryError("");
    setExitError("");
    setDateRangeError("");

    let hasError = false;

    // Validation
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

    setLoading(true);
    setCalculated(false);

    setTimeout(() => {
      setLoading(false);
      setCalculated(true);

      const bill = computeBill(isLostTicket, vehicleType, entryDate, entryTime, exitDate, exitTime);
      if (bill) {
        setResults(bill);
        if (isLostTicket) {
          showToast(`Lost ticket penalty applied for ${VEHICLE_CONFIGS[vehicleType].name}.`, "success");
        } else if (bill.totalMinutes <= 15) {
          showToast("Duration within grace period. Free parking applied.", "success");
        } else {
          showToast("Parking fee calculated successfully.", "success");
        }
      } else {
        showToast("Error computing receipt details.", "error");
      }
    }, 650);
  };

  const handlePresetSelect = (preset: {
    vehicle: "two-wheeler" | "sedan" | "suv" | "ev";
    lost: boolean;
    entryDate: string;
    entryTime: string;
    exitDate: string;
    exitTime: string;
    label: string;
  }) => {
    setVehicleType(preset.vehicle);
    setIsLostTicket(preset.lost);
    setEntryDate(preset.entryDate);
    setEntryTime(preset.entryTime);
    setExitDate(preset.exitDate);
    setExitTime(preset.exitTime);

    // Reset errors
    setEntryError("");
    setExitError("");
    setDateRangeError("");

    setLoading(true);
    setCalculated(false);

    setTimeout(() => {
      setLoading(false);
      setCalculated(true);
      const bill = computeBill(preset.lost, preset.vehicle, preset.entryDate, preset.entryTime, preset.exitDate, preset.exitTime);
      setResults(bill);
      showToast(`Applied preset: ${preset.label}`, "info");
    }, 600);
  };

  const handleReset = () => {
    setIsLostTicket(false);
    setVehicleType("sedan");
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

  // Preset Configurations
  const PRESETS = [
    {
      label: "Quick Visit (10 mins)",
      vehicle: "ev" as const,
      lost: false,
      entryDate: "2026-07-03",
      entryTime: "12:00",
      exitDate: "2026-07-03",
      exitTime: "12:10"
    },
    {
      label: "Shopping (3.5 hours)",
      vehicle: "sedan" as const,
      lost: false,
      entryDate: "2026-07-03",
      entryTime: "14:00",
      exitDate: "2026-07-03",
      exitTime: "17:30"
    },
    {
      label: "Full Work Day (9.5 hours)",
      vehicle: "two-wheeler" as const,
      lost: false,
      entryDate: "2026-07-03",
      entryTime: "08:30",
      exitDate: "2026-07-03",
      exitTime: "18:00"
    },
    {
      label: "Overnight (Capped)",
      vehicle: "suv" as const,
      lost: false,
      entryDate: "2026-07-03",
      entryTime: "19:00",
      exitDate: "2026-07-04",
      exitTime: "09:00"
    },
    {
      label: "Multi-Day Business Trip",
      vehicle: "sedan" as const,
      lost: false,
      entryDate: "2026-07-03",
      entryTime: "09:00",
      exitDate: "2026-07-05",
      exitTime: "16:45"
    },
    {
      label: "Lost Slip Penalty",
      vehicle: "sedan" as const,
      lost: true,
      entryDate: "2026-07-03",
      entryTime: "09:00",
      exitDate: "2026-07-03",
      exitTime: "09:00"
    }
  ];

  const entryComplete = entryDate && entryTime && !entryError;
  const exitComplete = exitDate && exitTime && !exitError && !dateRangeError;

  const currentVehicleConfig = VEHICLE_CONFIGS[vehicleType];
  const VehicleIcon = currentVehicleConfig.icon;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 bg-grid-pattern text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300 pb-20 relative overflow-hidden">
      
      {/* Background Decorative Blur Circles */}
      <div className="absolute top-10 left-10 w-[450px] h-[450px] rounded-full bg-blue-500/10 dark:bg-indigo-500/5 blur-[130px] pointer-events-none animate-float" />
      <div className="absolute bottom-20 right-10 w-[450px] h-[450px] rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-[130px] pointer-events-none animate-float" style={{ animationDelay: "-4s" }} />

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/50 bg-white/75 dark:bg-slate-950/70 backdrop-blur-md transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-blue-600 to-indigo-500 p-2.5 rounded-xl text-white shadow-lg shadow-blue-500/20 transform hover:scale-105 transition-transform duration-300">
              <ParkingCircle className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                Smart Parking
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-gradient-to-r from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/10 text-blue-700 dark:text-indigo-300 border border-blue-500/15">
                  Engine V2.0
                </span>
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">
                Public Sector & Government | Smart City Mobility
              </p>
            </div>
          </div>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-500 dark:text-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/40 shadow-sm"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="h-5 w-5 text-amber-500 animate-pulse" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative z-10">
        
        {/* Banner Section */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/60 dark:bg-slate-900/30 backdrop-blur-md shadow-xl shadow-slate-200/10 dark:shadow-none p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-8 transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/20 via-transparent to-indigo-50/10 dark:from-indigo-950/5 dark:to-transparent pointer-events-none" />
          <div className="space-y-4 max-w-xl relative z-10 text-center lg:text-left">
            <div className="inline-flex items-center space-x-1.5 bg-indigo-500/10 dark:bg-indigo-400/10 border border-indigo-200/30 dark:border-indigo-800/20 px-3.5 py-1 rounded-full text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
              <Building2 className="h-3.5 w-3.5 animate-pulse" />
              <span>Municipal Mobility Standard</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Smart Parking <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-400">
                Billing System Dashboard
              </span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto lg:mx-0">
              Check real-time parking tariffs, simulate check-ins/check-outs, and review calculated receipts dynamically with built-in grace periods, caps, and vehicle configuration details.
            </p>
          </div>

          {/* Interactive Gate Illustration SVG */}
          <div className="w-full max-w-[340px] md:max-w-[380px] flex-shrink-0 relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-3xl blur-xl opacity-20 dark:opacity-30 animate-pulse" />
            <div className="bg-white/80 dark:bg-slate-900/80 border border-white/60 dark:border-slate-800/50 rounded-2xl p-5 relative overflow-hidden flex flex-col items-center shadow-lg">
              
              <svg viewBox="0 0 300 180" className="w-full h-auto text-slate-400 dark:text-slate-500">
                {/* Ground grid */}
                <path d="M 10,140 L 290,140" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" className="opacity-45" />
                <rect x="20" y="140" width="260" height="8" rx="2" className="fill-slate-300 dark:fill-slate-700" />
                
                {/* Sensor path */}
                <path d="M 65,100 L 160,100 L 190,130" fill="none" stroke="url(#line-grad)" strokeWidth="1.5" strokeDasharray="3 3" className="opacity-70" />
                
                {/* Gate Column */}
                <rect x="50" y="55" width="28" height="85" rx="5" className="fill-indigo-600 dark:fill-indigo-500" />
                <rect x="54" y="62" width="20" height="20" rx="3" className="fill-slate-950" />
                
                {/* Status LED */}
                <circle cx="64" cy="72" r="3.5" className={calculated && !isLostTicket ? "fill-emerald-400 animate-pulse" : "fill-rose-500 animate-pulse"} />
                
                {/* RFID Symbol */}
                <path d="M 59,95 H 69" stroke="white" strokeWidth="1.5" />
                <path d="M 59,100 H 69" stroke="white" strokeWidth="1.5" />
                <path d="M 59,105 H 65" stroke="white" strokeWidth="1.5" />

                {/* Gate Arm */}
                <g 
                  className="origin-[64px_100px] transition-transform duration-700 ease-out" 
                  style={{ transform: calculated && !isLostTicket ? "rotate(-50deg)" : "rotate(0deg)" }}
                >
                  <rect x="74" y="96" width="165" height="8" rx="3" className="fill-amber-500" />
                  <rect x="85" y="96" width="12" height="8" className="fill-white" />
                  <rect x="110" y="96" width="12" height="8" className="fill-white" />
                  <rect x="135" y="96" width="12" height="8" className="fill-white" />
                  <rect x="160" y="96" width="12" height="8" className="fill-white" />
                  <rect x="185" y="96" width="12" height="8" className="fill-white" />
                  <rect x="210" y="96" width="12" height="8" className="fill-white" />
                  <circle cx="235" cy="100" r="6" className="fill-rose-500" />
                </g>

                {/* Moving vehicle representation */}
                <g className="translate-x-[25px] transition-transform duration-700">
                  <path d="M 125,130 H 225 V 108 H 202 L 182,86 H 144 L 125,108 Z" className={vehicleType === "ev" ? "fill-emerald-500/80" : "fill-blue-500/80 dark:fill-indigo-600/85"} />
                  {/* Car Glass */}
                  <path d="M 148,92 H 178 L 194,108 H 132 Z" className="fill-slate-200 dark:fill-slate-900/60 opacity-80" />
                  <circle cx="152" cy="130" r="11" className="fill-slate-900" />
                  <circle cx="152" cy="130" r="5" className="fill-slate-400" />
                  <circle cx="198" cy="130" r="11" className="fill-slate-900" />
                  <circle cx="198" cy="130" r="5" className="fill-slate-400" />
                  {/* Glowing headlight */}
                  <path d="M 125,115 L 100,122 L 100,110 Z" className={vehicleType === "ev" ? "fill-emerald-300 opacity-60" : "fill-amber-300 opacity-60"} />
                </g>

                <defs>
                  <linearGradient id="line-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="mt-4 flex items-center space-x-2 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-350">
                <span className={`h-2.5 w-2.5 rounded-full ${calculated && !isLostTicket ? "bg-emerald-500 animate-ping" : "bg-blue-500 animate-ping"}`} />
                <span>{calculated && !isLostTicket ? "Tariff Active - Gate Open" : "OCR License scanner idle"}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Preset Scenarios Panel */}
        <section className="bg-white/50 dark:bg-slate-900/20 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-5 space-y-3">
          <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-300">
            <Info className="h-4.5 w-4.5 text-indigo-500" />
            <h3 className="text-sm font-extrabold">Quick-Fill Scenario Simulations</h3>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => handlePresetSelect(preset)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 shadow-sm transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        {/* Dashboard Panels Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Form Details & Guidelines */}
          <div className="lg:col-span-7 flex flex-col space-y-8">
            
            {/* Input Log Card */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 flex-grow flex flex-col justify-between">
              <div className="space-y-6">
                
                <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gradient-to-tr from-blue-500/10 to-indigo-500/15 p-2.5 rounded-xl text-indigo-600 dark:text-indigo-455 border border-indigo-500/10">
                      <Ticket className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Parking Log Entry</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Configure parameters to calculate rates</p>
                    </div>
                  </div>
                  
                  {entryComplete && exitComplete && !isLostTicket && (
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                      <Check className="h-3 w-3" />
                      <span>Ready to compute</span>
                    </span>
                  )}
                </div>

                <form onSubmit={(e) => handleCalculate(e)} className="space-y-6">
                  
                  {/* Vehicle Type Selection */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                      Select Vehicle Category
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {Object.entries(VEHICLE_CONFIGS).map(([key, config]) => {
                        const Icon = config.icon;
                        const isSelected = vehicleType === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              setVehicleType(key as any);
                              setCalculated(false);
                            }}
                            className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition-all duration-300 text-center gap-2 cursor-pointer ${
                              isSelected
                                ? "bg-indigo-600/5 border-indigo-500 ring-2 ring-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700"
                            }`}
                          >
                            <Icon className={`h-6 w-6 ${isSelected ? "text-indigo-500 scale-110" : "text-slate-400"} transition-all`} />
                            <div>
                              <span className="block text-xs font-bold whitespace-nowrap">{config.name}</span>
                              <span className="block text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">₹{config.hourlyRate}/hr</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Lost Ticket Switch */}
                  <div className="flex items-center justify-between p-4 bg-slate-500/5 dark:bg-slate-800/10 border border-slate-200/60 dark:border-slate-800/40 rounded-2xl transition-all hover:bg-slate-500/10 dark:hover:bg-slate-800/20">
                    <div className="flex items-center space-x-3">
                      <FileWarning className="h-5 w-5 text-amber-500" />
                      <div>
                        <label htmlFor="lost-ticket" className="block text-sm font-semibold text-slate-900 dark:text-white cursor-pointer">
                          Lost Ticket Penalty
                        </label>
                        <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                          Bypasses duration and applies ₹{currentVehicleConfig.lostPenalty} fee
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
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-350 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                        isLostTicket ? "bg-amber-500 animate-pulse-border" : "bg-slate-300 dark:bg-slate-700"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-350 ${
                          isLostTicket ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Check-In / Check-Out Timestamps container */}
                  <div className={`grid grid-cols-1 sm:grid-cols-2 gap-5 transition-all duration-300 ${isLostTicket ? "opacity-20 pointer-events-none" : "opacity-100"}`}>
                    
                    {/* Check-In Inputs */}
                    <div className="space-y-4 bg-slate-500/5 dark:bg-slate-900/10 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800/30">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-bold text-blue-600 dark:text-blue-400 tracking-wider uppercase flex items-center space-x-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                          <span>Check-In</span>
                        </h4>
                        {entryComplete && <Check className="h-4 w-4 text-emerald-500" />}
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase">Entry Date</label>
                        <div className="relative">
                          <input
                            type="date"
                            value={entryDate}
                            onChange={(e) => {
                              setEntryDate(e.target.value);
                              setEntryError("");
                              setDateRangeError("");
                            }}
                            disabled={isLostTicket}
                            className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all dark:text-white ${
                              entryError ? "border-rose-500 focus:ring-rose-500/30" : "border-slate-200 dark:border-slate-800"
                            }`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase">Entry Time</label>
                        <input
                          type="time"
                          value={entryTime}
                          onChange={(e) => {
                            setEntryTime(e.target.value);
                            setEntryError("");
                            setDateRangeError("");
                          }}
                          disabled={isLostTicket}
                          className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all dark:text-white ${
                            entryError ? "border-rose-500 focus:ring-rose-500/30" : "border-slate-200 dark:border-slate-800"
                          }`}
                        />
                      </div>
                      {entryError && <p className="text-rose-500 text-[11px] font-semibold">{entryError}</p>}
                    </div>

                    {/* Check-Out Inputs */}
                    <div className="space-y-4 bg-slate-500/5 dark:bg-slate-900/10 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800/30">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase flex items-center space-x-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span>Check-Out</span>
                        </h4>
                        {exitComplete && <Check className="h-4 w-4 text-emerald-500" />}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase">Exit Date</label>
                        <input
                          type="date"
                          value={exitDate}
                          onChange={(e) => {
                            setExitDate(e.target.value);
                            setExitError("");
                            setDateRangeError("");
                          }}
                          disabled={isLostTicket}
                          className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all dark:text-white ${
                            exitError ? "border-rose-500 focus:ring-rose-500/30" : "border-slate-200 dark:border-slate-800"
                          }`}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase">Exit Time</label>
                        <input
                          type="time"
                          value={exitTime}
                          onChange={(e) => {
                            setExitTime(e.target.value);
                            setExitError("");
                            setDateRangeError("");
                          }}
                          disabled={isLostTicket}
                          className={`w-full px-3.5 py-2.5 bg-white dark:bg-slate-950 border rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all dark:text-white ${
                            exitError ? "border-rose-500 focus:ring-rose-500/30" : "border-slate-200 dark:border-slate-800"
                          }`}
                        />
                      </div>
                      {exitError && <p className="text-rose-500 text-[11px] font-semibold">{exitError}</p>}
                    </div>

                  </div>

                  {/* Range Error Alert */}
                  {dateRangeError && (
                    <div className="p-3.5 bg-rose-500/10 dark:bg-rose-950/20 border border-rose-500/20 rounded-xl text-rose-800 dark:text-rose-350 text-xs font-bold flex items-center space-x-2">
                      <AlertTriangle className="h-4.5 w-4.5 flex-shrink-0 text-rose-500" />
                      <span>{dateRangeError}</span>
                    </div>
                  )}
                </form>
              </div>

              {/* Form Buttons */}
              <div className="flex gap-4 pt-6 mt-6 border-t border-slate-200/50 dark:border-slate-800/50">
                <button
                  type="button"
                  onClick={() => handleCalculate()}
                  disabled={loading}
                  className="flex-1 inline-flex justify-center items-center px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm shadow-md hover:shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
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
                      Calculate Parking Fee
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/40 text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-900 font-extrabold text-sm transition-all flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-slate-500/30 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Parking Guidelines Card */}
            <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center space-x-3 border-b border-slate-200/50 dark:border-slate-800/50 pb-4">
                <div className="bg-emerald-500/10 p-2.5 rounded-xl text-emerald-600 dark:text-emerald-400 border border-emerald-500/10">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Regulatory Tariff Guidelines</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Official billing schedules mandated by Municipal Board</p>
                </div>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  "First 15 minutes of stay are completely free (Grace Period).",
                  "Every started hour is charged in full.",
                  "Lost slips bypass duration and apply a flat vehicle penalty.",
                  "Stay limits cap charges every 24 hours (Daily Cap).",
                  "Multi-day parking counts full days capped plus remaining hours.",
                  "Eco-discounts applied automatically to EV categories."
                ].map((rule, idx) => (
                  <li key={idx} className="flex items-start space-x-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                    <ChevronRight className="h-4 w-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Right Column: Ticket Invoice Card */}
          <div className="lg:col-span-5 flex">
            <div className="w-full glass-card ticket-card rounded-3xl p-6 sm:p-8 space-y-5 relative overflow-visible flex flex-col justify-between border-slate-200/80 dark:border-slate-800/50">
              
              {/* Ticket cutouts */}
              <div className="ticket-cutout-left" style={{ "--cutout-top": "66%" } as React.CSSProperties} />
              <div className="ticket-cutout-right" style={{ "--cutout-top": "66%" } as React.CSSProperties} />
              <div className="absolute -top-16 -right-16 w-32 h-32 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />

              <div className="space-y-5 flex-grow">
                <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 pb-4">
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center">
                    Billing Invoice
                  </h3>
                  <span className={`px-3 py-0.5 text-[10px] rounded-full font-bold border transition-colors ${
                    calculated 
                      ? "bg-indigo-500/10 dark:bg-indigo-500/20 border-indigo-500/20 text-indigo-700 dark:text-indigo-300"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500"
                  }`}>
                    {calculated ? "Slip Generated" : "Estimate"}
                  </span>
                </div>

                {/* Details Breakdown */}
                <div className="space-y-4">
                  
                  {/* Category info */}
                  <div className="flex justify-between items-center bg-slate-500/5 p-3 rounded-xl border border-slate-200/40 dark:border-slate-800/20 text-xs">
                    <span className="font-bold text-slate-500 dark:text-slate-400">Vehicle Category:</span>
                    <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                      <VehicleIcon className="h-4 w-4 text-indigo-500" />
                      <span>{currentVehicleConfig.name}</span>
                    </div>
                  </div>

                  {/* Durations */}
                  <div className="space-y-2">
                    <h4 className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Durations</h4>
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Total Duration</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {calculated && results ? results.totalDurationStr : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Billable Minutes</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {calculated && results ? (isLostTicket ? "N/A" : `${results.billableMinutes} mins`) : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Billable Hours</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {calculated && results ? (isLostTicket ? "N/A" : `${results.billableHours} hrs`) : "—"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-200/50 dark:border-slate-800/40" />

                  {/* Config & Rates */}
                  <div className="space-y-2">
                    <h4 className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Tariff Rules ({currentVehicleConfig.name})</h4>
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium font-medium">Hourly Rate</span>
                        <span className="font-bold text-slate-900 dark:text-white">₹{currentVehicleConfig.hourlyRate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Grace Period</span>
                        <span className="font-bold text-slate-900 dark:text-white">15 minutes</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Daily Cap</span>
                        <span className="font-bold text-slate-900 dark:text-white">₹{currentVehicleConfig.dailyCap}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Lost Ticket Penalty</span>
                        <span className="font-bold text-slate-900 dark:text-white">₹{currentVehicleConfig.lostPenalty}</span>
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-200/50 dark:border-slate-800/40" />

                  {/* Calculations */}
                  <div className="space-y-2">
                    <h4 className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Calculations</h4>
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Full Day Charges</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {calculated && results ? (isLostTicket ? "N/A" : `₹${results.fullDayCharges}`) : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Remaining Charges</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {calculated && results ? (isLostTicket ? "N/A" : `₹${results.remainingCharges}`) : "—"}
                        </span>
                      </div>
                      {isLostTicket && (
                        <div className="flex justify-between text-amber-600 dark:text-amber-400 font-bold bg-amber-500/5 p-2 rounded-lg border border-amber-500/10">
                          <span className="flex items-center gap-1.5">
                            <Info className="h-3.5 w-3.5" />
                            Lost Penalty Applied
                          </span>
                          <span>₹{currentVehicleConfig.lostPenalty}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dynamic Stay Timeline */}
                  {calculated && results && (
                    <div className="space-y-3 bg-slate-500/5 dark:bg-slate-900/10 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-800/30">
                      <h4 className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Calculated Step Sequence</h4>
                      <div className="relative flex flex-col space-y-3.5 pl-4 border-l-2 border-indigo-500/20 dark:border-indigo-500/10">
                        {/* Step 1: Entry */}
                        <div className="relative">
                          <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-blue-500 ring-4 ring-blue-500/20" />
                          <div className="text-xs">
                            <span className="font-bold text-slate-700 dark:text-slate-300">Check-In: </span>
                            <span className="text-slate-500 dark:text-slate-400">{isLostTicket ? "Not recorded (Lost)" : `${entryDate} ${entryTime}`}</span>
                          </div>
                        </div>
                        {/* Step 2: Grace Period */}
                        {!isLostTicket && (
                          <div className="relative">
                            <div className={`absolute -left-[21px] top-1.5 h-2 w-2 rounded-full ring-4 ${results.totalMinutes <= 15 ? 'bg-emerald-500 ring-emerald-500/20' : 'bg-slate-450 dark:bg-slate-600 ring-slate-400/20'}`} />
                            <div className="text-xs">
                              <span className="font-bold text-slate-700 dark:text-slate-300">Grace Check (15m): </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                {results.totalMinutes <= 15 ? "Applied (Free parking)" : "Exceeded (-15 mins applied)"}
                              </span>
                            </div>
                          </div>
                        )}
                        {/* Step 3: Breakdown details */}
                        {isLostTicket ? (
                          <div className="relative">
                            <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-amber-500 ring-4 ring-amber-500/20" />
                            <div className="text-xs text-amber-600 dark:text-amber-400 font-bold">
                              Ticket marked as lost. Applying default penalty fee.
                            </div>
                          </div>
                        ) : results.totalMinutes > 15 ? (
                          <>
                            {/* Days */}
                            {Math.floor(results.billableMinutes / 1440) > 0 && (
                              <div className="relative">
                                <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-indigo-500 ring-4 ring-indigo-500/20" />
                                <div className="text-xs">
                                  <span className="font-bold text-slate-700 dark:text-slate-300">Daily Cap Period: </span>
                                  <span className="text-slate-500 dark:text-slate-400">
                                    {Math.floor(results.billableMinutes / 1440)} day(s) capped at ₹{results.dailyCap}/day
                                  </span>
                                </div>
                              </div>
                            )}
                            {/* Remaining Hours */}
                            <div className="relative">
                              <div className={`absolute -left-[21px] top-1.5 h-2 w-2 rounded-full ring-4 ${results.remainingCharges === results.dailyCap ? 'bg-indigo-500 ring-indigo-500/20' : 'bg-blue-500 ring-blue-500/20'}`} />
                              <div className="text-xs">
                                <span className="font-bold text-slate-700 dark:text-slate-300">Excess Stay Hours: </span>
                                <span className="text-slate-500 dark:text-slate-400">
                                  {results.billableHours} hr(s) ➔ {results.remainingCharges === results.dailyCap ? `Capped at ₹${results.dailyCap}` : `₹${results.remainingCharges}`}
                                </span>
                              </div>
                            </div>
                          </>
                        ) : null}
                        {/* Step 4: Checkout */}
                        <div className="relative">
                          <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-indigo-500 ring-4 ring-indigo-500/20" />
                          <div className="text-xs">
                            <span className="font-bold text-slate-700 dark:text-slate-300">Check-Out: </span>
                            <span className="text-slate-500 dark:text-slate-400">{isLostTicket ? "Now" : `${exitDate} ${exitTime}`}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* Dotted tearing line */}
              <div className="my-3 border-t-2 border-dashed border-slate-200 dark:border-slate-800" />

              <div className="space-y-4">
                {/* Total Display */}
                <div className={`bg-slate-50 dark:bg-slate-950/60 border p-4.5 rounded-2xl space-y-1.5 text-center transition-all ${
                  calculated 
                    ? "border-emerald-500/40 dark:border-emerald-500/20 shadow-md shadow-emerald-500/5 ring-1 ring-emerald-500/10" 
                    : "border-slate-200/60 dark:border-slate-800/60"
                }`}>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    Final Parking Fee
                  </span>
                  <div className={`text-3xl font-black tracking-tight transition-all duration-300 ${
                    calculated 
                      ? "text-emerald-600 dark:text-emerald-450 scale-105" 
                      : "text-indigo-600 dark:text-indigo-400"
                  }`}>
                    {calculated && results ? `₹${results.totalFee.toFixed(2)}` : "—"}
                  </div>
                  <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold">
                    Inclusive of SGST, CGST, and municipal green cess.
                  </p>
                </div>

                {/* Slip Barcode */}
                <div className="space-y-1.5 pt-1 text-center">
                  <div className="inline-flex justify-center items-end h-8 space-x-[2px] opacity-65 dark:opacity-30">
                    {[1, 3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 4, 1, 3, 1, 2, 1, 3, 1, 2].map((width, idx) => (
                      <div key={idx} className="bg-slate-950 dark:bg-slate-100" style={{ width: `${width}px`, height: "100%" }} />
                    ))}
                  </div>
                  <p className="text-[9px] tracking-[0.22em] font-mono text-slate-400 dark:text-slate-500 uppercase">
                    {isLostTicket ? `LOST-TKT-${vehicleType.toUpperCase()}` : `PK-TKT-${entryTime.replace(":", "")}-${exitTime.replace(":", "")}`}
                  </p>
                </div>
              </div>

            </div>
          </div>

        </section>

        {/* Feature Cards Grid */}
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
                className="bg-white/80 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-6 shadow-md shadow-slate-200/5 hover:shadow-lg hover:border-slate-350 dark:hover:border-slate-700 transition-all transform hover:-translate-y-1 duration-300"
              >
                <div className={`inline-flex p-3 rounded-2xl border ${feat.color} mb-4`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="font-extrabold text-base text-slate-900 dark:text-white mb-2">{feat.title}</h4>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">{feat.desc}</p>
              </div>
            );
          })}
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-900 bg-white/40 dark:bg-slate-950 py-8 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
            Smart Parking Hourly Billing Engine © 2026
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
            Designed for Smart City Mobility | Municipal ICT Integration Platform
          </p>
        </div>
      </footer>

      {/* Toast Alert Popups */}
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
