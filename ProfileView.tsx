import React, { useMemo, useState } from "react";
import { User, Shield, Sparkles, LogOut, Trash2, Bell, HelpCircle } from "lucide-react";
import { InventoryItem } from "../types";

interface ProfileViewProps {
  inventory: InventoryItem[];
  onResetDatabase: () => void;
}

export default function ProfileView({ inventory, onResetDatabase }: ProfileViewProps) {
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [reminderDaysBefore, setReminderDaysBefore] = useState(2);
  const [isLogged, setIsLogged] = useState(true);

  // Stats
  const stats = useMemo(() => {
    const total = inventory.length;
    const eaten = inventory.filter(item => item.isEaten).length;
    const wasted = inventory.filter(item => item.isDiscarded).length;
    const active = inventory.filter(item => !item.isEaten && !item.isDiscarded).length;
    
    // Average weight of item = 0.25kg, 2.5kg CO2 per kg food, average $4.50 value
    const weightPrevented = Number((eaten * 0.25).toFixed(1));
    const moneySaved = Number((eaten * 4.5).toFixed(2));
    const co2Saved = Number((weightPrevented * 2.5).toFixed(1));
    const recoveryRate = total > 0 ? Math.round((eaten / (eaten + wasted || 1)) * 100) : 100;

    return {
      total,
      eaten,
      wasted,
      active,
      moneySaved,
      co2Saved,
      recoveryRate
    };
  }, [inventory]);

  const handleReset = () => {
    if (confirm("Are you sure you want to reset your kitchen database? This will restore the original demo items.")) {
      onResetDatabase();
      alert("Database reset completed successfully!");
    }
  };

  return (
    <div className="space-y-6 pb-24">
      
      {/* Header */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
          User Settings
        </span>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 mt-2">My Eco Profile</h1>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">Review your sustainability indicators and manage notification parameters.</p>
      </div>

      {/* Simulated authentication account card */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-sm flex items-center justify-between">
        {isLogged ? (
          <>
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-emerald-200">
                E
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">electromnicsaasc@gmail.com</h3>
                <p className="text-[10px] text-emerald-700 font-extrabold uppercase tracking-widest flex items-center mt-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-600 mr-1" /> Firebase Verified
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsLogged(false)}
              className="p-2.5 rounded-xl text-rose-500 hover:bg-rose-50 transition-colors active:scale-95"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </>
        ) : (
          <div className="w-full text-center py-4 space-y-3">
            <p className="text-xs text-slate-500 font-medium">You are currently logged out.</p>
            <button 
              onClick={() => setIsLogged(true)}
              className="bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md"
            >
              Log in with Google
            </button>
          </div>
        )}
      </div>

      {/* Broad sustainability metrics grid */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center">
          <Sparkles className="w-4 h-4 mr-1.5 text-emerald-600" /> Life-To-Date Eco Statistics
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Salvaged Items</span>
            <p className="text-2xl font-black text-emerald-600 mt-1">{stats.eaten}</p>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Safely consumed</p>
          </div>

          <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Wasted Items</span>
            <p className="text-2xl font-black text-rose-500 mt-1">{stats.wasted}</p>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Discarded or spoiled</p>
          </div>

          <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Food Saved Rate</span>
            <p className="text-2xl font-black text-teal-600 mt-1">{stats.recoveryRate}%</p>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Salvaged vs wasted</p>
          </div>

          <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Finances Preserved</span>
            <p className="text-2xl font-black text-slate-800 mt-1">${stats.moneySaved}</p>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Money saved</p>
          </div>
        </div>
      </div>

      {/* Notifications and reminder settings */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-extrabold text-gray-800 flex items-center">
          <Bell className="w-4 h-4 mr-1.5 text-emerald-500" /> Push Notifications & Reminders
        </h3>

        <div className="space-y-4 text-xs font-semibold text-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-gray-800">Freshness Alerts</h4>
              <p className="text-[10px] text-gray-400 font-medium mt-0.5">Send alerts before a food item declines in quality</p>
            </div>
            <input 
              type="checkbox"
              checked={remindersEnabled}
              onChange={(e) => setRemindersEnabled(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300"
            />
          </div>

          {remindersEnabled && (
            <div className="flex items-center justify-between border-t border-slate-50 pt-3">
              <div>
                <h4 className="font-bold text-gray-800">Reminder Horizon</h4>
                <p className="text-[10px] text-gray-400 font-medium mt-0.5">Days remaining threshold to trigger critical warnings</p>
              </div>
              <select 
                value={reminderDaysBefore}
                onChange={(e) => setReminderDaysBefore(Number(e.target.value))}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-gray-800"
              >
                <option value={1}>1 Day Remaining</option>
                <option value={2}>2 Days Remaining</option>
                <option value={3}>3 Days Remaining</option>
                <option value={5}>5 Days Remaining</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Reset database options */}
      <div className="bg-white p-5 rounded-3xl border border-rose-100/50 shadow-sm space-y-4">
        <h3 className="text-sm font-extrabold text-rose-950 flex items-center">
          <Trash2 className="w-4 h-4 mr-1.5 text-rose-500" /> Danger Zone
        </h3>

        <p className="text-xs text-gray-500 leading-normal">
          Wipes all current items, consumed items, and historical stats and reinstates the original demo inventory.
        </p>

        <button
          onClick={handleReset}
          className="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center shadow-sm"
        >
          <Trash2 className="w-4 h-4 mr-1.5" /> Clear & Reset All Kitchen Data
        </button>
      </div>

      {/* Educational info footer */}
      <div className="bg-slate-50 border border-slate-100 p-4.5 rounded-2xl flex items-start space-x-2.5 text-[11px] leading-relaxed text-gray-400 font-medium">
        <HelpCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
        <p>
          FreshScan AI operates fully offline using locally cached inventories, enabling instant catalog lookup anywhere. High-fidelity optical scanning utilizes active Gemini server clusters.
        </p>
      </div>

    </div>
  );
}
