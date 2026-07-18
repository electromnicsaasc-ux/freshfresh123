import { CatalogItem } from "../types";

export const CATALOG_DATABASE: CatalogItem[] = [
  {
    name: "Apple",
    category: "fruit",
    roomTempDays: 14,
    refrigeratedDays: 45,
    frozenDays: 180,
    tips: "Keep isolated in the crisper drawer as apples emit ethylene gas, which speeds up ripening of other produce.",
    signs: ["Wrinkled or mushy skin", "Soft brown bruises", "Internal mealy texture"]
  },
  {
    name: "Banana",
    category: "fruit",
    roomTempDays: 5,
    refrigeratedDays: 3,
    frozenDays: 90,
    tips: "Store at room temp on a hanger to prevent bruising. Peel and freeze overripe bananas for future baking or smoothies.",
    signs: ["Completely black skin with liquid release", "Very sour or fermented odor", "Mold at the crown stem"]
  },
  {
    name: "Tomato",
    category: "vegetable",
    roomTempDays: 7,
    refrigeratedDays: 5,
    frozenDays: 0,
    tips: "Store stem-side down at room temperature to prevent flavor loss and mealy texture caused by cold temperatures.",
    signs: ["Wrinkling or thin watery spots", "Juice leakage", "Visible white or black mold near stem"]
  },
  {
    name: "Spinach",
    category: "leafy greens",
    roomTempDays: 1,
    refrigeratedDays: 7,
    frozenDays: 30,
    tips: "Place a dry paper towel inside the container to absorb moisture and double the shelf life.",
    signs: ["Slime or soggy leaves", "Dark yellow or translucent spots", "Sour marshy odor"]
  },
  {
    name: "Broccoli",
    category: "vegetable",
    roomTempDays: 2,
    refrigeratedDays: 10,
    frozenDays: 120,
    tips: "Mist heads lightly but do not wrap tightly. Keep refrigerated in a ventilated bag.",
    signs: ["Yellowing of florets", "Black spots on crown", "Soft, rubbery stalks"]
  },
  {
    name: "Strawberries",
    category: "fruit",
    roomTempDays: 2,
    refrigeratedDays: 7,
    frozenDays: 120,
    tips: "Do not wash until immediately before eating. Wash-induced moisture stimulates immediate mold growth.",
    signs: ["Fuzzy grey mold", "Bruising and leakage", "Soft, water-soaked texture"]
  },
  {
    name: "Eggs",
    category: "eggs",
    roomTempDays: 1,
    refrigeratedDays: 35,
    frozenDays: 0,
    tips: "Keep eggs in their original carton on an inside shelf, not on the refrigerator door where temperature fluctuates.",
    signs: ["Sinks vs Floats test: Expired eggs float in water due to large air cells", "Strong sulfur smell upon cracking", "Pinkish or iridescent egg white"]
  },
  {
    name: "Milk",
    category: "dairy",
    roomTempDays: 0,
    refrigeratedDays: 7,
    frozenDays: 30,
    tips: "Store milk on lower back shelves where it is coldest. Never store milk on the refrigerator door.",
    signs: ["Sour or acidic odor", "Clumping, curdling, or thickening", "Yellowish separation"]
  },
  {
    name: "Yogurt",
    category: "dairy",
    roomTempDays: 0,
    refrigeratedDays: 21,
    frozenDays: 0,
    tips: "Keep tightly sealed. A thin layer of liquid whey on top is normal; just stir it back in.",
    signs: ["Yeast-like or sour smell", "Unusual mold colonies (green/pink)", "Excessive watery separation"]
  },
  {
    name: "Cheddar Cheese",
    category: "dairy",
    roomTempDays: 1,
    refrigeratedDays: 45,
    frozenDays: 180,
    tips: "Wrap tightly in parchment paper or beeswax wrap rather than plastic wrap to let the cheese breathe.",
    signs: ["White/green mold (hard cheeses can have mold sliced off; soft cheeses must be discarded)", "Dry, rock-hard texture", "Oily/rancid aroma"]
  },
  {
    name: "Salmon Fillet",
    category: "fish",
    roomTempDays: 0,
    refrigeratedDays: 2,
    frozenDays: 90,
    tips: "Store salmon immediately in the coldest spot in a sealed bag on top of a shallow bowl of ice.",
    signs: ["Strong, sour, ammoniacal odor", "Dull color, lacking natural sheen", "Flesh doesn't bounce back when pressed"]
  },
  {
    name: "Chicken Breast",
    category: "meat",
    roomTempDays: 0,
    refrigeratedDays: 2,
    frozenDays: 180,
    tips: "Place on the lowest shelf of the refrigerator in a leak-proof dish to prevent juices from spilling onto other food.",
    signs: ["Slimy or sticky surface texture", "Greyish or dull greenish cast", "Sour, sweetish, or pungent rotting smell"]
  },
  {
    name: "Ground Beef",
    category: "meat",
    roomTempDays: 0,
    refrigeratedDays: 2,
    frozenDays: 120,
    tips: "If not using within 48 hours of purchase, wrap securely and freeze immediately.",
    signs: ["Thoroughly grey/brown color throughout (surface can browning from oxidation, but inside should be reddish)", "Sticky or tacky feel", "Off odor"]
  },
  {
    name: "Greek Yogurt",
    category: "dairy",
    roomTempDays: 0,
    refrigeratedDays: 14,
    frozenDays: 0,
    tips: "Always use a completely clean spoon to scoop yogurt to prevent cross-contamination mold.",
    signs: ["Pungent yeasty smell", "Growth of furry mold spots on sides or top", "Watery or granular consistency"]
  },
  {
    name: "Coriander / Cilantro",
    category: "leafy greens",
    roomTempDays: 2,
    refrigeratedDays: 10,
    frozenDays: 0,
    tips: "Store like a bouquet of flowers: Trim stems and submerge in 1 inch of water in a glass, cover with plastic bag.",
    signs: ["Dark brown, soggy leaves", "Slimy stems", "Losing all aromatic smell"]
  },
  {
    name: "Blueberries",
    category: "fruit",
    roomTempDays: 3,
    refrigeratedDays: 10,
    frozenDays: 180,
    tips: "Remove any mushy or moldy berries from the carton immediately before storage to prevent spreading.",
    signs: ["White fuzzy mold", "Leaking juice and flattening", "Shriveled or mushy skins"]
  },
  {
    name: "Avocado",
    category: "fruit",
    roomTempDays: 5,
    refrigeratedDays: 7,
    frozenDays: 90,
    tips: "To speed up ripening, place in a brown paper bag with a banana. Once ripe, move to the fridge to suspend ripening.",
    signs: ["Extremely soft, squishy skin", "Inside is entirely black/dark brown with stringy texture", "Rancid or chemically smell"]
  },
  {
    name: "Potato",
    category: "vegetable",
    roomTempDays: 30,
    refrigeratedDays: 0,
    frozenDays: 0,
    tips: "Store in a dark, cool, dry place. Do not refrigerate, as cold converts potato starches to sugars, making them mealy.",
    signs: ["Sprouting green eyes (solanine is toxic; cut off heavy green areas)", "Wrinkled, spongy, or soft spots", "Rotting smell"]
  }
];
