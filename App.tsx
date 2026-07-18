import React, { useState, useEffect } from "react";
import { InventoryItem } from "./types";
import { INITIAL_INVENTORY } from "./data/initialInventory";
import { recalculateFreshness } from "./utils/date";

// Views
import BottomNavigation from "./components/BottomNavigation";
import DashboardView from "./components/DashboardView";
import ScanView from "./components/ScanView";
import InventoryView from "./components/InventoryView";
import LearnView from "./components/LearnView";
import ProfileView from "./components/ProfileView";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  // Load inventory from localStorage or default presets on boot
  useEffect(() => {
    const cached = localStorage.getItem("freshscan_inventory");
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as InventoryItem[];
        // Recalculate freshness scores dynamically based on elapsed time since logged
        const updated = parsed.map(item => ({
          ...item,
          freshnessPercentage: recalculateFreshness(item)
        }));
        setInventory(updated);
      } catch (e) {
        console.error("Failed loading inventory cache", e);
        setInventory(INITIAL_INVENTORY);
      }
    } else {
      setInventory(INITIAL_INVENTORY);
      localStorage.setItem("freshscan_inventory", JSON.stringify(INITIAL_INVENTORY));
    }
  }, []);

  // Save changes to localStorage whenever inventory updates
  const saveToStorage = (updatedList: InventoryItem[]) => {
    setInventory(updatedList);
    localStorage.setItem("freshscan_inventory", JSON.stringify(updatedList));
  };

  // Add a newly scanned item
  const handleSaveItem = (newItem: Omit<InventoryItem, "id" | "dateAdded"> & { dateAdded?: string }) => {
    const item: InventoryItem = {
      ...newItem,
      id: `food-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      dateAdded: newItem.dateAdded || new Date().toISOString()
    };
    const updated = [item, ...inventory];
    saveToStorage(updated);
  };

  // Mark an item as consumed / eaten
  const handleMarkEaten = (id: string) => {
    const updated = inventory.map(item => {
      if (item.id === id) {
        return { ...item, isEaten: true, isDiscarded: false };
      }
      return item;
    });
    saveToStorage(updated);
  };

  // Mark an item as discarded / spoiled
  const handleMarkDiscarded = (id: string) => {
    const updated = inventory.map(item => {
      if (item.id === id) {
        return { ...item, isDiscarded: true, isEaten: false };
      }
      return item;
    });
    saveToStorage(updated);
  };

  // Calibrate custom expiry days
  const handleUpdateExpiry = (id: string, days: number) => {
    const updated = inventory.map(item => {
      if (item.id === id) {
        return {
          ...item,
          shelfLife: {
            ...item.shelfLife,
            refrigeratedDays: days
          }
        };
      }
      return item;
    });
    saveToStorage(updated);
  };

  // Reset database back to default demo presets
  const handleResetDatabase = () => {
    saveToStorage(INITIAL_INVENTORY);
  };

  // Determine non-eaten, non-discarded count for bottom navigation badge
  const activeCount = inventory.filter(it => !it.isEaten && !it.isDiscarded).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      
      {/* Visual Frame Wrapper to present mobile-first responsive constraints on desktop screens */}
      <div className="w-full max-w-md mx-auto bg-[#fcfdfc] min-h-screen flex flex-col shadow-2xl relative border-x border-emerald-50/50">
        
        {/* App bar logo and header */}
        <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-5 py-3.5 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5.5 w-5.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-emerald-950">FreshScan AI</h1>
              <p className="text-[9px] font-semibold text-emerald-600 uppercase tracking-widest">AI-Powered Nutrition Analysis</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-bold text-emerald-700">AI Cloud Online</span>
          </div>
        </header>

        {/* Dynamic Inner Container Content */}
        <main className="flex-1 p-5 overflow-y-auto">
          {activeTab === "home" && (
            <DashboardView 
              inventory={inventory} 
              onNavigateToTab={setActiveTab}
              onMarkEaten={handleMarkEaten}
              onMarkDiscarded={handleMarkDiscarded}
            />
          )}

          {activeTab === "scan" && (
            <ScanView 
              onSaveItem={handleSaveItem} 
              onNavigateToTab={setActiveTab}
            />
          )}

          {activeTab === "inventory" && (
            <InventoryView 
              inventory={inventory}
              onMarkEaten={handleMarkEaten}
              onMarkDiscarded={handleMarkDiscarded}
              onUpdateExpiry={handleUpdateExpiry}
            />
          )}

          {activeTab === "learn" && (
            <LearnView />
          )}

          {activeTab === "profile" && (
            <ProfileView 
              inventory={inventory}
              onResetDatabase={handleResetDatabase}
            />
          )}
        </main>

        {/* Bottom Material Design 3 Navigation bar */}
        <BottomNavigation 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          itemCount={activeCount}
        />

      </div>
    </div>
  );
}
