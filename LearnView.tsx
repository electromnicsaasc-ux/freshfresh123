import React, { useState } from "react";
import { BookOpen, HelpCircle, ShieldCheck, Info, Sparkles, MapPin, AlertTriangle } from "lucide-react";
import { CATALOG_DATABASE } from "../data/catalog";

export default function LearnView() {
  const [selectedCategory, setSelectedCategory] = useState<string>("fruit");

  const categories = [
    { id: "fruit", label: "Fruits 🍎", desc: "Inspecting taut skins, pressure resistance, and crown moisture stems." },
    { id: "vegetable", label: "Vegetables 🥦", desc: "Assessing crispness, floret colors, and root/eyes degradation." },
    { id: "leafy greens", label: "Greens 🥬", desc: "Differentiating natural wilting from watery, bacterial slime." },
    { id: "dairy", label: "Dairy & Eggs 🥚", desc: "Float test guidelines, separation types, and mold safety margins." },
    { id: "meat", label: "Meat & Fish 🥩", desc: "Recognizing surface sticky slime, pigment oxidation, and fishy odors." }
  ];

  // Filter educational catalog entries
  const filteredCatalog = CATALOG_DATABASE.filter(item => {
    if (selectedCategory === "dairy") {
      return item.category === "dairy" || item.category === "eggs";
    }
    if (selectedCategory === "meat") {
      return item.category === "meat" || item.category === "fish";
    }
    return item.category === selectedCategory;
  });

  return (
    <div className="space-y-6 pb-24">
      
      {/* Header */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
          Educational Center
        </span>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 mt-2">Culinary Preservation Hub</h1>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">Master optical freshness markers and maximize cold chain shelf lifespans.</p>
      </div>

      {/* Proper Refrigerator Placement Guide Schematic */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center">
          <MapPin className="w-4 h-4 mr-1.5 text-emerald-600" /> Cold Chain Architecture (The Refrigerator Grid)
        </h3>
        
        <p className="text-xs text-slate-500 leading-relaxed">
          Storing food in the correct refrigerator tier drastically increases shelf life and prevents bacterial cross-contamination. Follow this science-backed layout:
        </p>

        {/* Vertical Fridge Schematic visual */}
        <div className="border border-slate-200/60 rounded-2xl overflow-hidden text-xs">
          
          {/* Top & Middle Shelves */}
          <div className="bg-emerald-50/20 p-4 border-b border-slate-200/60 space-y-1">
            <span className="text-[9px] font-extrabold tracking-wider uppercase text-emerald-800">Top & Middle Shelves (Stable Cool)</span>
            <p className="font-bold text-slate-800">Yogurt, Cheese, Leftovers, Deli Meats</p>
            <p className="text-[11px] text-slate-500 leading-normal">
              Temperature remains stable here. Perfect for ready-to-eat foods that do not require high-heat cooking.
            </p>
          </div>

          {/* Bottom Shelf */}
          <div className="bg-teal-50/20 p-4 border-b border-slate-200/60 space-y-1">
            <span className="text-[9px] font-extrabold tracking-wider uppercase text-teal-850">Bottom Shelf (Coldest Zone)</span>
            <p className="font-bold text-slate-800">Raw Poultry, Red Meats, Seafood</p>
            <p className="text-[11px] text-slate-500 leading-normal">
              Keep raw proteins here. It's the coldest spot, and placing them on the bottom ensures raw juices cannot drip and contaminate other groceries.
            </p>
          </div>

          {/* Crisper Drawers */}
          <div className="bg-slate-50/50 p-4 border-b border-slate-200/60 space-y-2">
            <span className="text-[9px] font-extrabold tracking-wider uppercase text-slate-800">Crisper Drawers (Humidity Controlled)</span>
            <div className="grid grid-cols-2 gap-4 text-[11px]">
              <div>
                <h4 className="font-bold text-slate-800">Closed Vents (High)</h4>
                <p className="text-slate-500 mt-0.5 leading-normal">Leafy Greens, Spinach, Broccoli. Retains moisture to keep greens crisp.</p>
              </div>
              <div>
                <h4 className="font-bold text-slate-800">Open Vents (Low)</h4>
                <p className="text-slate-500 mt-0.5 leading-normal">Apples, Pears, Avocados. Lets ethylene ripening gases escape safely.</p>
              </div>
            </div>
          </div>

          {/* Refrigerator Door */}
          <div className="bg-amber-50/20 p-4 space-y-1">
            <span className="text-[9px] font-extrabold tracking-wider uppercase text-amber-800">The Door (Warmest Zone)</span>
            <p className="font-bold text-slate-800">Condiments, Salad Dressing, Juices</p>
            <p className="text-[11px] text-slate-500 leading-normal">
              Experiences severe temperature swings. **NEVER** store milk, fresh poultry, or raw eggs in the door!
            </p>
          </div>

        </div>
      </div>

      {/* Freshness guides search catalog section */}
      <div className="space-y-4">
        <h3 className="text-sm font-extrabold text-gray-800 flex items-center">
          <BookOpen className="w-4 h-4 mr-1.5 text-emerald-600" /> Freshness Identification Manual
        </h3>

        {/* Category filters */}
        <div className="flex space-x-1.5 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 text-xs font-bold px-3 py-2 rounded-xl transition-all ${
                selectedCategory === cat.id
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "bg-white text-gray-500 border border-slate-100 hover:border-emerald-100"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Selected category overview */}
        <p className="text-xs text-slate-500 italic px-1">
          {categories.find(c => c.id === selectedCategory)?.desc}
        </p>

        {/* Catalog items display */}
        <div className="space-y-3">
          {filteredCatalog.map((item, idx) => (
            <div 
              key={idx}
              className="bg-white p-4.5 rounded-2xl border border-slate-100 shadow-sm space-y-3"
            >
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-extrabold text-gray-900">{item.name}</h4>
                <div className="flex space-x-2 text-[10px] font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  <span> Pantry: **{item.roomTempDays}d**</span>
                  <span>• Fridge: **{item.refrigeratedDays}d**</span>
                </div>
              </div>

              {/* Signs of decay */}
              <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                <span className="text-[9px] font-black uppercase tracking-wider text-rose-600 flex items-center">
                  <AlertTriangle className="w-3 h-3 mr-1" /> Signs of Spoilage (Discard immediately)
                </span>
                <ul className="list-disc pl-4 text-gray-600 space-y-0.5 font-medium leading-relaxed">
                  {item.signs.map((sign, sIdx) => (
                    <li key={sIdx}>{sign}</li>
                  ))}
                </ul>
              </div>

              {/* Preservation tip */}
              <div className="text-xs leading-normal text-gray-500 pl-1">
                <strong className="text-emerald-800">Chef Storage Tip:</strong> {item.tips}
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Zero-Waste Kitchen Principles */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-5 rounded-3xl shadow-md space-y-4">
        <h3 className="text-sm font-extrabold flex items-center space-x-1.5">
          <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" />
          <span>The 4 Golden Rules of Zero-Waste Kitchens</span>
        </h3>

        <div className="space-y-3.5 text-xs">
          <div className="flex items-start space-x-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-500/30 font-bold flex items-center justify-center shrink-0">1</div>
            <div>
              <h4 className="font-extrabold text-emerald-300">First In, First Out (FIFO)</h4>
              <p className="text-emerald-100/80 mt-0.5 leading-normal">Always place newly bought groceries in the back, and pull older products to the front where they are highly visible and will be used first.</p>
            </div>
          </div>

          <div className="flex items-start space-x-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-500/30 font-bold flex items-center justify-center shrink-0">2</div>
            <div>
              <h4 className="font-extrabold text-emerald-300">Freeze on Day 2, not Day 7</h4>
              <p className="text-emerald-100/80 mt-0.5 leading-normal">If you recognize you won't consume raw proteins, sliced bread, or berries within 48 hours of purchase, freeze them immediately rather than waiting for structural deterioration.</p>
            </div>
          </div>

          <div className="flex items-start space-x-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-500/30 font-bold flex items-center justify-center shrink-0">3</div>
            <div>
              <h4 className="font-extrabold text-emerald-300">Preserve Herbs in Bouquets</h4>
              <p className="text-emerald-100/80 mt-0.5 leading-normal">Cilantro, parsley, and asparagus should be placed stem-first in a water-filled glass with a loose bag on top—not tossed dry in a plastic drawer.</p>
            </div>
          </div>

          <div className="flex items-start space-x-2.5">
            <div className="w-5 h-5 rounded-full bg-emerald-500/30 font-bold flex items-center justify-center shrink-0">4</div>
            <div>
              <h4 className="font-extrabold text-emerald-300">The Power of Purees</h4>
              <p className="text-emerald-100/80 mt-0.5 leading-normal">Slightly bruised apples, wrinkled tomatoes, or wilted spinach have lost their aesthetic appeal, but their core flavor and nutrition are preserved. Roast, blend, or puree them into premium hot soups and smooth sauces!</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
