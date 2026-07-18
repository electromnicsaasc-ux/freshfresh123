import { InventoryItem } from "../types";

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "demo-banana",
    name: "Yellow Bananas (Speckled)",
    category: "fruit",
    // Added 2.5 days ago to demonstrate freshness decay in real-time
    dateAdded: new Date(Date.now() - 2.5 * 24 * 60 * 60 * 1000).toISOString(),
    initialFreshness: 85,
    freshnessPercentage: 50,
    buyAvoidRecommendation: "Use Soon",
    visualIndicators: ["Slightly soft neck", "Sugar speckles on peel", "Firm core"],
    nutrients: {
      vitaminC: "80% of peak",
      fiber: "2.6g per 100g",
      protein: "1.1g per 100g",
      minerals: "Potassium, Magnesium, Vitamin B6",
      overallNutritionScore: 82
    },
    storageRecommendations: {
      location: "Countertop bowl, away from direct heat",
      humidity: "Ambient room air",
      container: "Hang on hanger to prevent pressure spots",
      washingAdvice: "Wipe with damp cloth if needed. Rinse peel right before slicing."
    },
    shelfLife: {
      roomTempDays: 5,
      refrigeratedDays: 3,
      frozenDays: 90
    },
    wasteReductionTip: "Perfect sweet stage for banana bread or pancakes! Or peel, slice, and freeze for creamy smoothies."
  },
  {
    id: "demo-spinach",
    name: "Fresh Baby Spinach",
    category: "leafy greens",
    // Added 1.2 days ago
    dateAdded: new Date(Date.now() - 1.2 * 24 * 60 * 60 * 1000).toISOString(),
    initialFreshness: 95,
    freshnessPercentage: 78,
    buyAvoidRecommendation: "Buy",
    visualIndicators: ["Bright green leaves", "Crisp stalks", "No damp mushiness"],
    nutrients: {
      vitaminC: "85% retained",
      fiber: "2.2g per 100g",
      protein: "2.9g per 100g",
      minerals: "Iron, Calcium, Folate, Vitamin K",
      overallNutritionScore: 92
    },
    storageRecommendations: {
      location: "Refrigerator crisper drawer (vents closed)",
      humidity: "High humidity",
      container: "Airtight container lined with a dry paper towel to absorb condensation",
      washingAdvice: "Do not wash beforehand. Wash thoroughly with ice-cold water right before consuming."
    },
    shelfLife: {
      roomTempDays: 1,
      refrigeratedDays: 6,
      frozenDays: 30
    },
    wasteReductionTip: "Wilted leaves are perfect to stir into scrambled eggs, hot curries, pasta sauces, or blend into green sauces."
  },
  {
    id: "demo-salmon",
    name: "Atlantic Salmon Fillet",
    category: "fish",
    // Added 0.1 days ago (just purchased!)
    dateAdded: new Date(Date.now() - 0.1 * 24 * 60 * 60 * 1000).toISOString(),
    initialFreshness: 98,
    freshnessPercentage: 95,
    buyAvoidRecommendation: "Buy",
    visualIndicators: ["Moist translucent sheen", "Firm springs back flesh", "Fresh sea air aroma"],
    nutrients: {
      vitaminC: "Trace",
      fiber: "0g",
      protein: "22g per 100g",
      minerals: "Omega-3 Fatty Acids, Vitamin D, Selenium",
      overallNutritionScore: 98
    },
    storageRecommendations: {
      location: "Lowest shelf of the refrigerator",
      humidity: "Cold, dry containment",
      container: "Vacuum sealed or double wrapped in parchment & heavy-duty wrap",
      washingAdvice: "Do not wash under tap to avoid cross-contamination. Pat dry with clean towel before searing."
    },
    shelfLife: {
      roomTempDays: 0,
      refrigeratedDays: 2,
      frozenDays: 120
    },
    wasteReductionTip: "Squeeze fresh lemon juice on top to extend storage freshness. If not cooking today, freeze in airtight container immediately."
  }
];
