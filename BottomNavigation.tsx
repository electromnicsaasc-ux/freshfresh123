import React from "react";
import { Home, Scan, ClipboardList, BookOpen, User } from "lucide-react";

interface BottomNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  itemCount: number;
}

export default function BottomNavigation({ activeTab, setActiveTab, itemCount }: BottomNavigationProps) {
  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "scan", label: "Scan", icon: Scan, isMain: true },
    { id: "inventory", label: "Inventory", icon: ClipboardList, badge: itemCount },
    { id: "learn", label: "Learn", icon: BookOpen },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-[0_-4px_20px_-4px_rgba(0,0,0,0.05)] px-4 pb-safe-bottom">
      <div className="max-w-md mx-auto flex items-center justify-between h-20">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          if (item.isMain) {
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className="relative flex flex-col items-center justify-center -mt-10"
                aria-label="Scan Food Item"
              >
                {/* Floating main camera premium glow */}
                <div className="absolute w-16 h-16 rounded-full bg-emerald-500/10 animate-ripple z-0" />
                <div className="absolute w-14 h-14 rounded-full bg-emerald-500/20 animate-ping z-0" style={{ animationDuration: '4s' }} />
                
                <div className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center shadow-lg shadow-emerald-200 border-[6px] border-slate-50 transition-transform active:scale-95 ${
                  isActive 
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider mt-1.5 transition-colors ${isActive ? "text-emerald-600" : "text-slate-400"}`}>
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className="relative flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all active:scale-95"
            >
              <div className={`p-1.5 rounded-xl transition-colors ${
                isActive ? "text-emerald-600" : "text-slate-400 hover:text-slate-600"
              }`}>
                <Icon className="w-5.5 h-5.5" />
              </div>
              <span className={`text-[9px] font-extrabold uppercase tracking-widest mt-0.5 transition-colors ${
                isActive ? "text-emerald-600" : "text-slate-400"
              }`}>
                {item.label}
              </span>
              
              {/* Badge count */}
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute top-1 right-1 bg-rose-500 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full min-w-[16px] h-4 flex items-center justify-center border border-white shadow-sm">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
