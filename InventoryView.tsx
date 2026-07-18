import React, { useState, useMemo } from "react";
import { InventoryItem, Recipe } from "../types";
import { 
  Search, 
  Trash2, 
  Check, 
  Utensils, 
  Sparkles, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  CheckCircle,
  HelpCircle,
  RotateCcw
} from "lucide-react";
import { getDaysRemaining } from "../utils/date";

interface InventoryViewProps {
  inventory: InventoryItem[];
  onMarkEaten: (id: string) => void;
  onMarkDiscarded: (id: string) => void;
  onUpdateExpiry: (id: string, days: number) => void;
}

const CATEGORY_PILLS = [
  { id: "all", label: "All Items" },
  { id: "fruit", label: "Fruits 🍎" },
  { id: "vegetable", label: "Vegetables 🥦" },
  { id: "leafy greens", label: "Greens 🥬" },
  { id: "dairy", label: "Dairy 🥛" },
  { id: "eggs", label: "Eggs 🥚" },
  { id: "meat", label: "Meat 🥩" },
  { id: "fish", label: "Fish 🐟" },
  { id: "packaged groceries", label: "Groceries 📦" }
];

export default function InventoryView({ 
  inventory, 
  onMarkEaten, 
  onMarkDiscarded,
  onUpdateExpiry
}: InventoryViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filterType, setFilterType] = useState<"active" | "eaten" | "discarded">("active");
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  // Expiry customizer state
  const [editingDaysId, setEditingDaysId] = useState<string | null>(null);
  const [customDaysVal, setCustomDaysVal] = useState<number | "">("");

  // Recipe Generator State
  const [selectedForRecipe, setSelectedForRecipe] = useState<string[]>([]);
  const [recipeLoading, setRecipeLoading] = useState(false);
  const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[] | null>(null);

  // Filter and Search Inventory
  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
      
      let matchesFilter = false;
      if (filterType === "active") {
        matchesFilter = !item.isEaten && !item.isDiscarded;
      } else if (filterType === "eaten") {
        matchesFilter = !!item.isEaten;
      } else if (filterType === "discarded") {
        matchesFilter = !!item.isDiscarded;
      }

      return matchesSearch && matchesCategory && matchesFilter;
    });
  }, [inventory, searchTerm, selectedCategory, filterType]);

  // Handle batch selection for recipes
  const handleToggleSelectForRecipe = (id: string) => {
    if (selectedForRecipe.includes(id)) {
      setSelectedForRecipe(prev => prev.filter(item => item !== id));
    } else {
      setSelectedForRecipe(prev => [...prev, id]);
    }
  };

  // Call express server to get AI-generated recipes
  const generateZeroWasteRecipes = async () => {
    if (selectedForRecipe.length === 0) {
      alert("Please select at least one ingredient to generate recipes.");
      return;
    }

    setRecipeLoading(true);
    setGeneratedRecipes(null);

    const itemsToPost = inventory
      .filter(item => selectedForRecipe.includes(item.id))
      .map(item => ({
        name: item.name,
        category: item.category,
        daysRemaining: getDaysRemaining(item)
      }));

    try {
      const response = await fetch("/api/generate-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: itemsToPost })
      });

      if (!response.ok) {
        throw new Error("Recipe generation failed");
      }

      const data = await response.json();
      setGeneratedRecipes(data.recipes || []);
    } catch (err) {
      console.error("Failed to generate recipes:", err);
      alert("Encountered an error with Recipe Generation. Running zero-waste kitchen recipe generator in offline fallback mode.");
      
      // Fallback recipes
      setGeneratedRecipes([
        {
          title: "Chef's Zero-Waste Harvest Skillet",
          ingredients: [...itemsToPost.map(it => `1 cup sliced ${it.name}`), "2 tbsp Olive Oil", "Minced Garlic & Onion", "Salt, pepper, and pantry spices"],
          instructions: [
            "In a large frying pan, sauté onions and garlic in olive oil until soft and translucent.",
            "Toss in the tougher ingredients (like meat or root veggies) first and sauté for 4 minutes.",
            "Add remaining ingredients and cook until hot and fragrant.",
            "Serve topped with cheese or green herbs."
          ],
          prepTime: "15 mins",
          difficulty: "Easy",
          wasteSavedTip: "This rustic skillet is custom-made to preserve texture of any vegetable, protein, or pantry starch close to its date."
        }
      ]);
    } finally {
      setRecipeLoading(false);
    }
  };

  const handleApplyCustomExpiry = (id: string) => {
    if (customDaysVal !== "") {
      onUpdateExpiry(id, Number(customDaysVal));
      setEditingDaysId(null);
      setCustomDaysVal("");
    }
  };

  return (
    <div className="space-y-6 pb-24">
      
      {/* Tab Header */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
          Intelligent Tracker
        </span>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 mt-2">My Food Inventory</h1>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">Monitor real-time decay and custom-calibrate shelf lifespans.</p>
      </div>

      {/* Main Filter switches: Active vs Saved */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200/50">
        <button
          onClick={() => { setFilterType("active"); setExpandedItemId(null); }}
          className={`flex-1 text-xs font-bold py-2 rounded-xl transition-all active:scale-95 ${
            filterType === "active" ? "bg-white text-emerald-700 shadow-sm font-extrabold" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Active Food
        </button>
        <button
          onClick={() => { setFilterType("eaten"); setExpandedItemId(null); }}
          className={`flex-1 text-xs font-bold py-2 rounded-xl transition-all active:scale-95 ${
            filterType === "eaten" ? "bg-white text-emerald-700 shadow-sm font-extrabold" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Saved (Eaten)
        </button>
        <button
          onClick={() => { setFilterType("discarded"); setExpandedItemId(null); }}
          className={`flex-1 text-xs font-bold py-2 rounded-xl transition-all active:scale-95 ${
            filterType === "discarded" ? "bg-white text-emerald-700 shadow-sm font-extrabold" : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Wasted 🗑️
        </button>
      </div>

      {/* Search Input and category filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search inventory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-3.5 text-xs font-semibold shadow-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Category Pills horizontal scroller */}
        <div className="flex space-x-2 overflow-x-auto pb-1.5 no-scrollbar -mx-4 px-4">
          {CATEGORY_PILLS.map((pill) => (
            <button
              key={pill.id}
              onClick={() => setSelectedCategory(pill.id)}
              className={`shrink-0 text-xs font-bold px-4 py-2 rounded-full border transition-all active:scale-95 ${
                selectedCategory === pill.id
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-50"
                  : "bg-white text-slate-600 border-slate-200/80 hover:border-emerald-200"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory list items */}
      <div className="space-y-3">
        {filteredInventory.length > 0 ? (
          filteredInventory.map((item) => {
            const daysRemaining = getDaysRemaining(item);
            const isExpanded = expandedItemId === item.id;
            
            // Progress Bar Color mapping
            let progressColor = "bg-emerald-500";
            let textColor = "text-emerald-600";
            let bgUrgencyColor = "bg-emerald-50";
            
            if (daysRemaining <= 2) {
              progressColor = "bg-rose-500";
              textColor = "text-rose-600";
              bgUrgencyColor = "bg-rose-50";
            } else if (daysRemaining <= 4) {
              progressColor = "bg-amber-500";
              textColor = "text-amber-600";
              bgUrgencyColor = "bg-amber-50";
            }

            // Simple percentage bound for bar visual
            const isFridge = item.storageRecommendations.location.toLowerCase().includes("fridge") || 
                             item.storageRecommendations.location.toLowerCase().includes("refrigerator") ||
                             item.storageRecommendations.location.toLowerCase().includes("crisper");
            const maxLifeDays = isFridge 
              ? (item.shelfLife.refrigeratedDays || 7) 
              : (item.shelfLife.roomTempDays || 5);
            const barPercentage = Math.max(0, Math.min(100, (daysRemaining / maxLifeDays) * 100));

            return (
              <div 
                key={item.id}
                id={`inventory-card-${item.id}`}
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:border-emerald-100 transition-colors"
              >
                
                {/* Visual Card Header */}
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center space-x-3 min-w-0">
                    
                    {/* Checkbox for AI Recipe Selection (Active state only) */}
                    {filterType === "active" && (
                      <input 
                        type="checkbox"
                        checked={selectedForRecipe.includes(item.id)}
                        onChange={() => handleToggleSelectForRecipe(item.id)}
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 shrink-0 border-gray-300"
                      />
                    )}

                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100/50 flex items-center justify-center text-xl shrink-0">
                        {item.category === "fruit" ? "🍎" : item.category === "vegetable" ? "🥦" : item.category === "meat" ? "🥩" : item.category === "dairy" ? "🥛" : item.category === "fish" ? "🐟" : "🥬"}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-gray-800 truncate">{item.name}</h3>
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">
                        {item.category} • logged {new Date(item.dateAdded).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Urgency state bubble */}
                  <div className="flex items-center space-x-2 shrink-0">
                    <span className={`text-[10px] font-black px-2 py-1 rounded-full ${bgUrgencyColor} ${textColor}`}>
                      {daysRemaining <= 0 ? "Expired" : `${daysRemaining}d remaining`}
                    </span>
                    
                    {/* Collapse Button */}
                    <button 
                      onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                      className="p-1 rounded-lg hover:bg-slate-50 text-gray-400"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Quality Progression Countdown Bar */}
                {filterType === "active" && (
                  <div className="w-full bg-slate-100 h-1">
                    <div 
                      className={`h-full ${progressColor} transition-all duration-500`} 
                      style={{ width: `${barPercentage}%` }}
                    />
                  </div>
                )}

                {/* Collapsible Details Panel */}
                {isExpanded && (
                  <div className="bg-slate-50/50 border-t border-slate-100 p-4 space-y-4 text-xs">
                    
                    {/* Storage Guidelines block */}
                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-0.5">Recommended Spot</span>
                        <p className="font-semibold text-gray-700">{item.storageRecommendations.location}</p>
                      </div>
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-0.5">Atmosphere Humidity</span>
                        <p className="font-semibold text-gray-700">{item.storageRecommendations.humidity}</p>
                      </div>
                    </div>

                    {/* Washing/Container details */}
                    <div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 block mb-0.5">Washing Instructions</span>
                      <p className="text-gray-600 leading-normal">{item.storageRecommendations.washingAdvice}</p>
                    </div>

                    {/* Expiry / Freshness Calibration Panel */}
                    {filterType === "active" && (
                      <div className="bg-white p-3.5 rounded-xl border border-slate-100/50 flex flex-col sm:flex-row justify-between items-center gap-3">
                        <div className="text-center sm:text-left">
                          <h4 className="font-bold text-gray-800 flex items-center justify-center sm:justify-start">
                            <Clock className="w-3.5 h-3.5 mr-1 text-emerald-500" /> Quality Countdown
                          </h4>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            Calibrate or prolong predicted days:
                          </p>
                        </div>

                        {editingDaysId === item.id ? (
                          <div className="flex items-center space-x-2">
                            <input
                              type="number"
                              placeholder="Days"
                              value={customDaysVal}
                              onChange={(e) => setCustomDaysVal(e.target.value === "" ? "" : Number(e.target.value))}
                              className="w-16 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-center font-bold focus:outline-none"
                            />
                            <button
                              onClick={() => handleApplyCustomExpiry(item.id)}
                              className="bg-emerald-500 text-white font-extrabold px-3 py-1 rounded-lg"
                            >
                              Apply
                            </button>
                            <button
                              onClick={() => setEditingDaysId(null)}
                              className="text-gray-400 text-xs hover:underline"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setEditingDaysId(item.id); setCustomDaysVal(daysRemaining); }}
                            className="text-xs font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-lg active:scale-95 transition-all"
                          >
                            Calibrate Expiry
                          </button>
                        )}
                      </div>
                    )}

                    {/* Waste Reduction tip */}
                    <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/40">
                      <span className="text-[9px] font-black uppercase tracking-wider text-emerald-800 block mb-0.5">Waste Prevention Tip</span>
                      <p className="text-emerald-950/80 leading-relaxed font-medium">{item.wasteReductionTip}</p>
                    </div>

                    {/* Active Controls */}
                    {filterType === "active" && (
                      <div className="flex gap-2 justify-end pt-1">
                        <button
                          onClick={() => onMarkEaten(item.id)}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold px-4 py-2 rounded-xl flex items-center shadow-sm active:scale-95 transition-all"
                        >
                          <Check className="w-3.5 h-3.5 mr-1" /> Mark as Eaten
                        </button>
                        <button
                          onClick={() => onMarkDiscarded(item.id)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-extrabold px-4 py-2 rounded-xl flex items-center active:scale-95 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" /> Mark as Wasted
                        </button>
                      </div>
                    )}

                  </div>
                )}

              </div>
            );
          })
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <HelpCircle className="w-8 h-8 text-gray-300 mx-auto" />
            <p className="text-xs text-gray-400 font-medium mt-2">No items match your selected filters.</p>
          </div>
        )}
      </div>

      {/* Dynamic AI Recipe Generator Panel */}
      {filterType === "active" && (
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white p-5 rounded-3xl shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
          
          <div className="relative z-10 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[9px] font-black tracking-wider uppercase bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full">
                  ⚡ Smart Kitchen Assist
                </span>
                <h3 className="text-base font-extrabold mt-1.5 flex items-center">
                  <Utensils className="w-4 h-4 mr-1.5 text-emerald-400 animate-pulse" /> Zero-Waste Recipe Generator
                </h3>
              </div>
              
              <span className="text-xs text-slate-400 bg-slate-800 px-2.5 py-1 rounded-xl font-bold">
                {selectedForRecipe.length} selected
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-normal">
              Select expiring items using the checkboxes above, and FreshScan AI will generate dynamic recipes utilizing them perfectly to divert waste.
            </p>

            <button
              onClick={generateZeroWasteRecipes}
              disabled={selectedForRecipe.length === 0 || recipeLoading}
              className={`w-full font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center transition-all ${
                selectedForRecipe.length > 0 && !recipeLoading
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:opacity-90 shadow-lg shadow-emerald-500/10 active:scale-95 cursor-pointer"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed"
              }`}
            >
              <Sparkles className="w-4 h-4 mr-1.5 animate-pulse" />
              {recipeLoading ? "AI is constructing zero-waste recipes..." : "Generate AI Zero-Waste Recipes"}
            </button>
          </div>
        </div>
      )}

      {/* AI Recipe Results Sheet Display */}
      {generatedRecipes && (
        <div className="bg-white border border-emerald-100 rounded-3xl p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-black uppercase text-gray-800">FreshScan AI Generated Recipes</h3>
            </div>
            <button 
              onClick={() => setGeneratedRecipes(null)}
              className="text-xs font-bold text-gray-400 hover:text-gray-600"
            >
              Clear
            </button>
          </div>

          <div className="space-y-6">
            {generatedRecipes.map((recipe, idx) => (
              <div key={idx} className="space-y-3.5 border-b border-slate-50 last:border-0 pb-5 last:pb-0">
                <div className="flex justify-between items-start">
                  <h4 className="text-sm font-black text-gray-900">{recipe.title}</h4>
                  <div className="flex items-center space-x-1 bg-emerald-50 text-emerald-600 font-bold text-[10px] px-2 py-0.5 rounded-full">
                    <Clock className="w-3 h-3" />
                    <span>{recipe.prepTime} ({recipe.difficulty})</span>
                  </div>
                </div>

                {/* Ingredients list */}
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">Ingredients needed:</span>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs text-gray-600 font-medium pl-3 list-disc">
                    {recipe.ingredients.map((ing, i) => (
                      <li key={i}>{ing}</li>
                    ))}
                  </ul>
                </div>

                {/* Preparation steps */}
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">Cooking steps:</span>
                  <ol className="text-xs text-gray-600 space-y-1.5 list-decimal pl-4 leading-relaxed font-medium">
                    {recipe.instructions.map((step, i) => (
                      <li key={i} className="pl-0.5">{step}</li>
                    ))}
                  </ol>
                </div>

                {/* Waste saved tip banner */}
                <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50 text-xs">
                  <span className="font-extrabold text-emerald-800 block">💚 Waste Reduction Value:</span>
                  <p className="text-emerald-950/80 leading-normal mt-0.5 font-medium">{recipe.wasteSavedTip}</p>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
