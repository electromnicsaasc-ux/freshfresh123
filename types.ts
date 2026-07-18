export type FoodCategory = 
  | "fruit" 
  | "vegetable" 
  | "eggs" 
  | "dairy" 
  | "leafy greens" 
  | "packaged groceries" 
  | "fish" 
  | "meat";

export interface Nutrients {
  vitaminC: string;
  fiber: string;
  protein: string;
  minerals: string;
  overallNutritionScore: number;
}

export interface StorageRecommendations {
  location: string;
  humidity: string;
  container: string;
  washingAdvice: string;
}

export interface ShelfLife {
  roomTempDays: number;
  refrigeratedDays: number;
  frozenDays: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: FoodCategory;
  dateAdded: string; // ISO String
  initialFreshness: number; // 0 - 100
  freshnessPercentage: number; // current recalculated freshness
  buyAvoidRecommendation: "Buy" | "Avoid" | "Use Soon" | "Discard" | string;
  visualIndicators: string[];
  nutrients: Nutrients;
  storageRecommendations: StorageRecommendations;
  shelfLife: ShelfLife;
  wasteReductionTip: string;
  scannedImage?: string; // Base64
  barcode?: string;
  customExpiryDate?: string; // User selected or barcode parsed
  isEaten?: boolean;
  isDiscarded?: boolean;
}

export interface Recipe {
  title: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  difficulty: string;
  wasteSavedTip: string;
}

export interface CatalogItem {
  name: string;
  category: FoodCategory;
  roomTempDays: number;
  refrigeratedDays: number;
  frozenDays: number;
  tips: string;
  signs: string[];
}
