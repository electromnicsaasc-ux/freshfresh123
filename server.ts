import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON payloads up to 20MB for base64 images
app.use(express.json({ limit: "20mb" }));

// Lazy initialize Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY environment variable is not defined. AI features will run with fallback mock data.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Global safety check for API availability
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    time: new Date().toISOString()
  });
});

// Primary Endpoint: Analyze Food Image
app.post("/api/analyze-image", async (req, res) => {
  const { image, mimeType, barcode, barcodeFormat } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    // Return high quality mock analysis if API Key is not set yet
    console.log("Mocking image analysis due to missing API Key.");
    return res.json(getMockAnalysis(barcode || "Green Apple"));
  }

  try {
    const ai = getGeminiClient();

    let contents: any[] = [];
    let promptString = `You are FreshScan AI, an expert food scientist and culinary safety AI.
Analyze the provided food item.
Provide an extremely accurate, objective evaluation of its freshness, quality indicators, expected shelf life, storage instructions, nutrition, and suggestions to avoid food waste.`;

    if (image && mimeType) {
      contents.push({
        inlineData: {
          mimeType: mimeType,
          data: image
        }
      });
      promptString += `\nCarefully inspect the image for visual indicators of degradation, such as color changes, texture, bruises, mold, wrinkles, shine, and overall maturity.`;
    }

    if (barcode) {
      promptString += `\nNote that a barcode was scanned: ${barcode} (format: ${barcodeFormat || "unknown"}). If this is a known consumer product, identify it and integrate its packaged food properties, such as typical shelf-life post-opening or visual shelf life guidelines.`;
    }

    contents.push({ text: promptString });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: contents },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Identified item name (e.g. 'Ripe Red Tomato', 'Slightly Browned Avocado')" },
            category: { type: Type.STRING, description: "One of: fruit, vegetable, eggs, dairy, leafy greens, packaged groceries, fish, meat" },
            confidenceScore: { type: Type.INTEGER, description: "Confidence score of detection (0 to 100)" },
            freshnessPercentage: { type: Type.INTEGER, description: "Estimated freshness score (0 to 100) based on visual wear, oxidation, or expiry" },
            buyAvoidRecommendation: { type: Type.STRING, description: "Advice: Buy, Avoid, Use Soon, or Discard" },
            visualIndicators: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of identified visual attributes, e.g., ['firm skin', 'slight bruising', 'wrinkling near stem']"
            },
            nutrients: {
              type: Type.OBJECT,
              properties: {
                vitaminC: { type: Type.STRING, description: "Estimated Vitamin C remaining/retained (e.g. 'Highly preserved' or '85% of standard')" },
                fiber: { type: Type.STRING, description: "Estimated fiber content" },
                protein: { type: Type.STRING, description: "Estimated protein content" },
                minerals: { type: Type.STRING, description: "Estimated key minerals" },
                overallNutritionScore: { type: Type.INTEGER, description: "Estimated percentage of nutrition retained compared to peak freshness (0 to 100)" }
              },
              required: ["vitaminC", "fiber", "protein", "minerals", "overallNutritionScore"]
            },
            storageRecommendations: {
              type: Type.OBJECT,
              properties: {
                location: { type: Type.STRING, description: "Best storage spot (e.g., 'Crisper drawer', 'Pantry', 'Airtight container in fridge')" },
                humidity: { type: Type.STRING, description: "Ideal humidity level (e.g., 'High humidity', 'Low humidity')" },
                container: { type: Type.STRING, description: "Recommended storage container" },
                washingAdvice: { type: Type.STRING, description: "Advice on whether to wash before storing or right before consuming" }
              },
              required: ["location", "humidity", "container", "washingAdvice"]
            },
            shelfLife: {
              type: Type.OBJECT,
              properties: {
                roomTempDays: { type: Type.INTEGER, description: "Expected remaining days at room temp" },
                refrigeratedDays: { type: Type.INTEGER, description: "Expected remaining days in refrigerator" },
                frozenDays: { type: Type.INTEGER, description: "Expected remaining days in freezer (use 0 if freeze-sensitive or not recommended)" }
              },
              required: ["roomTempDays", "refrigeratedDays", "frozenDays"]
            },
            wasteReductionTip: { type: Type.STRING, description: "A creative tip to utilize or process this ingredient if it's close to expiration" }
          },
          required: [
            "name", "category", "confidenceScore", "freshnessPercentage", "buyAvoidRecommendation",
            "visualIndicators", "nutrients", "storageRecommendations", "shelfLife", "wasteReductionTip"
          ]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini API");
    }

    const data = JSON.parse(resultText);
    res.json(data);
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: "Failed to analyze image using Gemini API.",
      details: error.message,
      fallback: getMockAnalysis(barcode || "Unknown Food")
    });
  }
});

// Generate recipes using ingredients nearing expiration
app.post("/api/generate-recipes", async (req, res) => {
  const { items } = req.body; // array of objects with { name, category, daysRemaining }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Invalid or empty ingredients list" });
  }

  if (!process.env.GEMINI_API_KEY) {
    console.log("Mocking recipes due to missing API Key.");
    return res.json({ recipes: getMockRecipes(items) });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `You are a creative zero-waste chef. Suggest 3 healthy, simple, and delicious recipes that prioritize using these expiring ingredients:
${items.map(item => `- ${item.name} (${item.daysRemaining} days remaining)`).join("\n")}

You can assume basic pantry staples (olive oil, salt, pepper, garlic, water) are available.
Return a structured JSON list of recipes.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recipes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                  instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  prepTime: { type: Type.STRING, description: "e.g. '15 mins'" },
                  difficulty: { type: Type.STRING, description: "e.g. 'Easy', 'Medium'" },
                  wasteSavedTip: { type: Type.STRING, description: "How this recipe saves waste" }
                },
                required: ["title", "ingredients", "instructions", "prepTime", "difficulty", "wasteSavedTip"]
              }
            }
          },
          required: ["recipes"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Gemini Recipe API Error:", error);
    res.status(500).json({
      error: "Failed to generate recipes.",
      details: error.message,
      fallback: { recipes: getMockRecipes(items) }
    });
  }
});

// Helper for high quality offline/local/fallback mocks
function getMockAnalysis(barcodeOrName: string) {
  const lowercaseInput = barcodeOrName.toLowerCase();

  let name = "Fresh Greens";
  let category = "vegetable";
  let confidenceScore = 95;
  let freshnessPercentage = 90;
  let buyAvoidRecommendation = "Buy";
  let visualIndicators = ["Vibrant green color", "Crisp texture", "No yellowing", "Firm stems"];
  let vitaminC = "90% retained";
  let fiber = "2.8g per 100g";
  let protein = "1.5g per 100g";
  let minerals = "Iron, Calcium, Potassium";
  let overallNutritionScore = 95;
  let location = "Crisper drawer in refrigerator";
  let humidity = "High humidity (close vents)";
  let container = "Wrapped loosely in dry reusable towel in perforated bag";
  let washingAdvice = "Do not wash before storing. Excess moisture promotes mold. Wash right before consumption.";
  let roomTempDays = 2;
  let refrigeratedDays = 7;
  let frozenDays = 0;
  let wasteReductionTip = "If leaves start to wilt, blend them into a nutritious green smoothie or sauté in olive oil with garlic.";

  if (lowercaseInput.includes("banana")) {
    name = "Banana (Yellow with Speckles)";
    category = "fruit";
    confidenceScore = 98;
    freshnessPercentage = 80;
    buyAvoidRecommendation = "Buy / Use Soon";
    visualIndicators = ["Bright yellow skin", "Minor brown sugar freckles", "Firm pulp with minor neck softness"];
    vitaminC = "120% standard (fully active)";
    fiber = "2.6g per 100g";
    protein = "1.1g per 100g";
    minerals = "High Potassium, Vitamin B6, Magnesium";
    overallNutritionScore = 88;
    location = "Fruit bowl at room temperature";
    humidity = "Ambient humidity";
    container = "Hang on a banana hanger to avoid pressure bruising";
    washingAdvice = "No washing needed before storing. Wash outer peel before slicing if desired.";
    roomTempDays = 4;
    refrigeratedDays = 3; // Browns peel, but preserves flesh
    frozenDays = 30; // Great for baking/smoothies if peeled first
    wasteReductionTip = "If bananas become overripe, peel and freeze them for creamy smoothies or mash them up to bake a classic banana bread!";
  } else if (lowercaseInput.includes("tomato")) {
    name = "Vine-Ripened Tomato";
    category = "vegetable";
    confidenceScore = 96;
    freshnessPercentage = 85;
    buyAvoidRecommendation = "Buy";
    visualIndicators = ["Plump red skin", "Slightly firm to touch", "Green intact calyx", "No juice leakage"];
    vitaminC = "80% retained (rich in Lycopene)";
    fiber = "1.2g per 100g";
    protein = "0.9g per 100g";
    minerals = "Potassium, Vitamin K, Lycopene antioxidant";
    overallNutritionScore = 90;
    location = "Countertop (Room Temp), away from direct sunlight";
    humidity = "Moderate humidity";
    container = "Store stem-side down on a flat surface to prevent bruising";
    washingAdvice = "Wash with cold water right before slicing. Do not store wet.";
    roomTempDays = 5;
    refrigeratedDays = 3; // Refrigeration makes tomatoes mealy, so pantry is preferred
    frozenDays = 0;
    wasteReductionTip = "Overripe tomatoes can be roasted with olive oil, garlic, and herbs to make a rich rustic pasta sauce.";
  } else if (lowercaseInput.includes("apple")) {
    name = "Crisp Honeycrisp Apple";
    category = "fruit";
    confidenceScore = 99;
    freshnessPercentage = 95;
    buyAvoidRecommendation = "Buy";
    visualIndicators = ["Glossy taut skin", "Extremely firm flesh", "No indentations or brown spots"];
    vitaminC = "95% retained";
    fiber = "4.4g per Apple";
    protein = "0.5g per 100g";
    minerals = "Potassium, Vitamin C";
    overallNutritionScore = 96;
    location = "Crisper drawer in refrigerator (isolated)";
    humidity = "High humidity";
    container = "Keep in a drawer away from ethylene-sensitive vegetables as apples release ripening gas";
    washingAdvice = "Wash thoroughly with water right before eating to remove natural wax.";
    roomTempDays = 14;
    refrigeratedDays = 45;
    frozenDays = 120; // Best in cooked pies
    wasteReductionTip = "If apples lose their crunch, slice and bake them with cinnamon for a warm, comforting baked apple dessert.";
  } else if (lowercaseInput.includes("milk") || lowercaseInput.includes("dairy")) {
    name = "Whole Pasteurised Milk";
    category = "dairy";
    confidenceScore = 92;
    freshnessPercentage = 75;
    buyAvoidRecommendation = "Use Soon";
    visualIndicators = ["Uniform white color", "No separation or curdling", "Carton is fully sealed without swelling"];
    vitaminC = "N/A";
    fiber = "0g";
    protein = "3.4g per 100g";
    minerals = "Calcium, Vitamin D, Phosphorus";
    overallNutritionScore = 80;
    location = "Main refrigerator shelf (NOT the door)";
    humidity = "Controlled cold";
    container = "Original plastic bottle or carton, tightly capped";
    washingAdvice = "Wipe container exterior before opening to maintain sanitary seal.";
    roomTempDays = 0;
    refrigeratedDays = 5;
    frozenDays = 30; // Thaw in fridge before drinking
    wasteReductionTip = "If milk is reaching its date but smells fine, use it to make bechamel sauce, pancakes, or freeze into cubes for coffee smoothies!";
  } else if (lowercaseInput.includes("fish") || lowercaseInput.includes("salmon")) {
    name = "Fresh Atlantic Salmon Fillet";
    category = "fish";
    confidenceScore = 97;
    freshnessPercentage = 90;
    buyAvoidRecommendation = "Buy";
    visualIndicators = ["Bright pinkish-orange hue", "Firm resilient flesh", "No fishy odor", "Moist, shiny appearance"];
    vitaminC = "Trace";
    fiber = "0g";
    protein = "20g per 100g";
    minerals = "Omega-3 Fatty Acids, Selenium, Vitamin B12";
    overallNutritionScore = 95;
    location = "Coldest shelf in the refrigerator, on a bed of ice";
    humidity = "Cold, damp environment";
    container = "Double-wrapped in moisture-proof wrap or vacuum bag";
    washingAdvice = "Pat dry with a clean paper towel before seasoning. Do not rinse to avoid spreading bacteria.";
    roomTempDays = 0;
    refrigeratedDays = 2;
    frozenDays = 90;
    wasteReductionTip = "If you can't cook fish within 2 days, freeze it immediately in a vacuum bag or heavy-duty foil.";
  } else if (lowercaseInput.includes("meat") || lowercaseInput.includes("beef") || lowercaseInput.includes("chicken")) {
    name = "Premium Chicken Breast Fillet";
    category = "meat";
    confidenceScore = 94;
    freshnessPercentage = 88;
    buyAvoidRecommendation = "Buy";
    visualIndicators = ["Healthy pink hue", "Firm moist muscle", "Neutral fresh odor", "Packaged without excess purging liquid"];
    vitaminC = "N/A";
    fiber = "0g";
    protein = "31g per 100g";
    minerals = "Iron, Zinc, Vitamin B6, Niacin";
    overallNutritionScore = 92;
    location = "Bottom shelf of refrigerator to avoid drip contamination";
    humidity = "High cold stability";
    container = "Keep in original airtight wrap or airtight glass container";
    washingAdvice = "Do NOT wash raw meat. It splatters pathogens onto kitchen surfaces. Cook directly to safe internal temperature.";
    roomTempDays = 0;
    refrigeratedDays = 2;
    frozenDays = 180;
    wasteReductionTip = "If chicken is raw and nearing expiration, cook it entirely with a simple seasoning, then slice for salads or sandwich toppings throughout the week.";
  } else if (barcodeOrName.match(/^\d+$/)) {
    // Looks like a barcode but no match
    name = "Packaged Groceries (Barcode: " + barcodeOrName + ")";
    category = "packaged groceries";
    confidenceScore = 90;
    freshnessPercentage = 85;
    buyAvoidRecommendation = "Buy";
    visualIndicators = ["Sealed container", "No swelling, dents, or rust", "Clear print of best before date"];
    vitaminC = "Stable";
    fiber = "Variable";
    protein = "Variable";
    minerals = "Variable";
    overallNutritionScore = 85;
    location = "Cool dry pantry";
    humidity = "Low humidity";
    container = "Original package, tightly closed after opening";
    washingAdvice = "Wipe outer dust from package before opening.";
    roomTempDays = 30;
    refrigeratedDays = 60;
    frozenDays = 0;
    wasteReductionTip = "Always rotate pantry products using the FIFO (First In, First Out) system. Put older products in the front of your shelves!";
  }

  return {
    name,
    category,
    confidenceScore,
    freshnessPercentage,
    buyAvoidRecommendation,
    visualIndicators,
    nutrients: {
      vitaminC,
      fiber,
      protein,
      minerals,
      overallNutritionScore
    },
    storageRecommendations: {
      location,
      humidity,
      container,
      washingAdvice
    },
    shelfLife: {
      roomTempDays,
      refrigeratedDays,
      frozenDays
    },
    wasteReductionTip
  };
}

function getMockRecipes(items: any[]) {
  const itemNames = items.map(it => it.name).join(" and ");
  return [
    {
      title: "Fresh Harvest Stir-Fry",
      ingredients: [...items.map(it => `1 cup ${it.name}`), "2 cloves Garlic, minced", "1 tbsp Olive Oil or Soy sauce", "Salt and pepper to taste", "Cooked Rice or Noodles for serving"],
      instructions: [
        "Chop all ingredients into uniform bite-sized pieces.",
        "Heat the oil in a large skillet or wok over medium-high heat.",
        "Add minced garlic and sauté for 30 seconds until fragrant.",
        "Toss in the harder ingredients first, then leafy greens, cooking for 5-7 minutes.",
        "Season with soy sauce, salt, and pepper. Serve hot over cooked rice or noodles."
      ],
      prepTime: "15 mins",
      difficulty: "Easy",
      wasteSavedTip: `Transforms expiring ${itemNames} into a highly customizable, nutritious stir-fry, locking in vitamins before they degrade.`
    },
    {
      title: "Zero-Waste Creamy Soup",
      ingredients: [...items.map(it => `2 cups ${it.name}`), "1 medium Onion, diced", "3 cups Vegetable or Chicken broth", "1/2 cup Cream or Greek Yogurt", "Fresh herbs for garnish"],
      instructions: [
        "In a soup pot, heat a splash of oil and cook diced onions until soft and translucent.",
        "Add your chopped vegetables and pour in the warm broth.",
        "Bring to a boil, then cover and simmer on low for 15-20 minutes until ingredients are fully tender.",
        "Use an immersion blender to purée the mixture until silky smooth.",
        "Stir in cream or yogurt, adjust seasoning, and serve with crispy croutons."
      ],
      prepTime: "25 mins",
      difficulty: "Medium",
      wasteSavedTip: "Pureeing is the ultimate trick for soft, bruised, or wrinkled vegetables. No one will notice slight cosmetic imperfections!"
    },
    {
      title: "Crispy Baked Sheet-Pan Feast",
      ingredients: [...items.map(it => `1-2 cups ${it.name}`), "2 tbsp Olive oil", "1 tsp Garlic powder", "1 tsp Paprika", "Sea salt to taste"],
      instructions: [
        "Preheat your oven to 400°F (200°C) and line a large baking sheet with parchment paper.",
        "Cut your ingredients into uniform pieces and spread them in a single layer on the sheet pan.",
        "Drizzle generously with olive oil and toss with garlic powder, paprika, and salt.",
        "Roast for 20-25 minutes, tossing halfway, until golden brown and crispy at the edges.",
        "Enjoy as a tasty side dish or add to bowls and salads."
      ],
      prepTime: "30 mins",
      difficulty: "Easy",
      wasteSavedTip: "Roasting carmelizes natural sugars in aging produce, imparting a wonderfully rich flavor while extending shelf life."
    }
  ];
}

// Vite middleware for development vs static build for production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FreshScan AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
