import React, { useMemo } from "react";
import { InventoryItem } from "../types";
import { 
  TrendingDown, 
  Trash2, 
  Heart, 
  Sparkles, 
  ShieldAlert, 
  TrendingUp, 
  Calendar, 
  ArrowRight,
  MapPin,
  CheckCircle2
} from "lucide-react";
import { getDaysRemaining } from "../utils/date";

interface DashboardViewProps {
  inventory: InventoryItem[];
  onNavigateToTab: (tab: string) => void;
  onMarkEaten: (id: string) => void;
  onMarkDiscarded: (id: string) => void;
}

export default function DashboardView({ 
  inventory, 
  onNavigateToTab, 
  onMarkEaten, 
  onMarkDiscarded 
}: DashboardViewProps) {
  
  // Calculate dynamic stats
  const activeItems = useMemo(() => {
    return inventory.filter(item => !item.isEaten && !item.isDiscarded);
  }, [inventory]);

  const urgentItems = useMemo(() => {
    return activeItems
      .map(item => ({ ...item, daysLeft: getDaysRemaining(item) }))
      .filter(item => item.daysLeft <= 2)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [activeItems]);

  const stats = useMemo(() => {
    const eatenCount = inventory.filter(item => item.isEaten).length;
    const discardedCount = inventory.filter(item => item.isDiscarded).length;
    
    // Calculate simulated CO2 saved and money saved based on eaten/prevented items
    // Average weight of item = 0.2kg, 2.5kg CO2 per kg food, average $4.00 value
    const preventedWeightKg = Number((eatenCount * 0.25).toFixed(1));
    const co2SavedKg = Number((preventedWeightKg * 2.5).toFixed(1));
    const moneySaved = Number((eatenCount * 4.5).toFixed(2));
    
    // Average freshness score of current inventory
    const avgFreshness = activeItems.length > 0 
      ? Math.round(activeItems.reduce((sum, item) => sum + item.freshnessPercentage, 0) / activeItems.length)
      : 0;

    return {
      activeCount: activeItems.length,
      eatenCount,
      discardedCount,
      preventedWeightKg,
      co2SavedKg,
      moneySaved,
      avgFreshness
    };
  }, [inventory, activeItems]);

  // Waste Reduction Tip list
  const dailyTip = useMemo(() => {
    const tips = [
      "Keep bananas away from other fruits unless you want to ripen them quickly—they release natural ethylene gases that accelerate decay.",
      "Do not wash leafy greens or berries before putting them in the fridge. Moisture stimulates mold growth. Wash them right before eating!",
      "Store tomatoes and potatoes on the counter, not in the fridge. Cold air alters their enzymes, making tomatoes mealy and turning potato starch to sugar.",
      "The float test: Place eggs in a bowl of water. If they lie flat on the bottom, they are very fresh. If they stand upright, they are still safe but need using. If they float to the top, discard them!",
      "Line your salad crisper drawer with dry reusable paper towels or clean dry cloths. They absorb excess moisture and prevent leafy greens from turning to slime.",
      "Freeze stale bread! Slice it first, freeze in a bag, and toast slices straight from the freezer for perfect crispy toast with zero waste."
    ];
    // Select tip based on day of month
    const index = new Date().getDate() % tips.length;
    return tips[index];
  }, []);

  return (
    <div className="space-y-6 pb-24">
      
      {/* Brand Greeting & Premium Level Tag */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
            FreshScan AI Active
          </span>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 mt-1.5">Kitchen Overview</h1>
        </div>
        
        {/* User Level Display */}
        <div className="flex items-center gap-1.5 bg-emerald-600 text-white text-[11px] font-extrabold px-3.5 py-1.5 rounded-full shadow-md shadow-emerald-200 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>
            {stats.eatenCount >= 8 ? "Waste Warrior" : stats.eatenCount >= 3 ? "Eco Protector" : "Green Novice"}
          </span>
        </div>
      </div>

      {/* Hero Sustainability Impact Dashboard Card */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-6 shadow-xl shadow-slate-950/20 border border-slate-800">
        <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-24 h-24 bg-teal-400/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="relative z-10 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Your Impact Score</p>
              <h2 className="text-3xl font-black mt-1 text-emerald-400">${stats.moneySaved}</h2>
              <p className="text-xs text-slate-300/80 mt-1 font-medium">Saved from food waste</p>
            </div>
            
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">CO₂ Diverted</span>
              <h3 className="text-xl font-extrabold text-white mt-1">{stats.co2SavedKg} kg</h3>
              <p className="text-xs text-slate-300/80 mt-1 font-medium">Greenhouse gases prevented</p>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 flex justify-between text-xs text-slate-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {stats.eatenCount} items salvaged
            </span>
            <span className="flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-emerald-400" />
              {stats.preventedWeightKg} kg food saved
            </span>
          </div>
        </div>
      </div>

      {/* Freshness Stats Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 text-lg font-black shrink-0">
            {stats.activeCount}
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Active Food</p>
            <p className="text-sm font-extrabold text-slate-800">In Inventory</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-700 text-lg font-black shrink-0">
            {stats.avgFreshness}%
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Avg Quality</p>
            <p className="text-sm font-extrabold text-slate-800">Freshness Index</p>
          </div>
        </div>
      </div>

      {/* Critical Warnings / Urgent Items Section */}
      {urgentItems.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5 text-amber-600 font-extrabold text-sm uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4 animate-bounce" />
              <span>Consume Immediately ({urgentItems.length})</span>
            </div>
            <button 
              onClick={() => onNavigateToTab("inventory")}
              className="text-xs font-bold text-emerald-600 flex items-center hover:underline"
            >
              Get Recipes <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </button>
          </div>

          <div className="space-y-2.5">
            {urgentItems.slice(0, 3).map((item) => (
              <div 
                key={item.id} 
                id={`urgent-item-${item.id}`}
                className="bg-amber-50/40 hover:bg-amber-50 border border-amber-100/70 p-3.5 rounded-2xl flex items-center justify-between transition-all shadow-sm"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="relative flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-xl">
                      {item.category === "fruit" ? "🍎" : item.category === "vegetable" ? "🥦" : item.category === "meat" ? "🥩" : item.category === "dairy" ? "🥛" : item.category === "fish" ? "🐟" : "🥬"}
                    </div>
                    <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white text-[8px] font-black px-1 rounded-full">
                      {item.daysLeft}d
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-gray-800 truncate">{item.name}</h4>
                    <p className="text-xs text-amber-700 font-medium">
                      Est. {item.freshnessPercentage}% fresh • {item.daysLeft <= 0 ? "Expired" : `${item.daysLeft} days left`}
                    </p>
                  </div>
                </div>

                {/* Quick actions for urgent items */}
                <div className="flex items-center space-x-1.5 shrink-0">
                  <button 
                    onClick={() => onMarkEaten(item.id)}
                    className="p-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 active:scale-95 transition-all text-xs font-bold"
                    title="Mark as consumed"
                  >
                    Eat
                  </button>
                  <button 
                    onClick={() => onMarkDiscarded(item.id)}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95 transition-all"
                    title="Mark as discarded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {urgentItems.length > 3 && (
              <p className="text-center text-xs text-gray-400 font-medium">
                And {urgentItems.length - 3} other items need using. Visit the **Inventory** tab to generate a zero-waste recipe!
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50/30 border border-emerald-100/50 p-4 rounded-2xl flex items-center justify-between shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-emerald-100/70 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-emerald-950">All Food is Secure</h4>
              <p className="text-xs text-emerald-700 font-medium">No items expiring in the next 48 hours.</p>
            </div>
          </div>
          <button 
            onClick={() => onNavigateToTab("scan")}
            className="text-xs font-extrabold text-emerald-600 px-3 py-1.5 bg-white border border-emerald-100 rounded-xl hover:bg-emerald-50 shadow-sm"
          >
            Scan New
          </button>
        </div>
      )}

      {/* FreshScan AI Action Hub Call to action */}
      <div className="bg-white p-5 rounded-2xl border border-emerald-50/50 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-gray-800 flex items-center space-x-1">
          <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
          <span>Zero-Waste Kitchen Tip</span>
        </h3>
        <p className="text-xs leading-relaxed text-gray-500 bg-emerald-50/40 p-3 rounded-xl border border-emerald-50">
          {dailyTip}
        </p>
      </div>

      {/* Quick Launch scan banner */}
      <div 
        onClick={() => onNavigateToTab("scan")}
        className="cursor-pointer bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 p-4 rounded-2xl flex items-center justify-between group shadow-sm hover:border-emerald-200 transition-all"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
            <TrendingUp className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-emerald-900">Check Your Produce Freshness</h4>
            <p className="text-xs text-emerald-600/80">Get instant AI storage and shelf-life instructions.</p>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
      </div>

      {/* Recent Activity summary */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-400">Recently Saved</h3>
          <button 
            onClick={() => onNavigateToTab("inventory")}
            className="text-xs font-bold text-emerald-600 hover:underline"
          >
            View Inventory
          </button>
        </div>

        {activeItems.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {activeItems.slice(0, 4).map((item) => {
              const daysLeft = getDaysRemaining(item);
              const colorClass = daysLeft <= 2 ? "text-amber-500 bg-amber-50" : "text-emerald-500 bg-emerald-50";
              return (
                <div 
                  key={item.id} 
                  id={`recent-item-${item.id}`}
                  className="bg-white p-3.5 rounded-2xl border border-gray-100 flex flex-col justify-between shadow-sm space-y-2 hover:border-emerald-100 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xl">
                      {item.category === "fruit" ? "🍎" : item.category === "vegetable" ? "🥦" : item.category === "meat" ? "🥩" : item.category === "dairy" ? "🥛" : item.category === "fish" ? "🐟" : "🥬"}
                    </span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${colorClass}`}>
                      {daysLeft} days left
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 line-clamp-1">{item.name}</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-wider font-semibold">{item.category}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-400 font-medium">Your inventory is currently empty.</p>
            <button 
              onClick={() => onNavigateToTab("scan")}
              className="mt-2 text-xs font-extrabold text-emerald-600 px-3 py-1 bg-emerald-50 rounded-xl"
            >
              Scan first item
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
