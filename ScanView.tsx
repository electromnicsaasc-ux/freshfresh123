import React, { useState, useRef, useEffect } from "react";
import { 
  Camera, 
  Upload, 
  Scan, 
  Sparkles, 
  Info, 
  RotateCcw, 
  Plus, 
  AlertTriangle, 
  ShieldCheck, 
  Activity, 
  Flame, 
  Droplet,
  PackageCheck,
  MapPin,
  Calendar
} from "lucide-react";
import { InventoryItem } from "../types";
import { Html5QrcodeScanner } from "html5-qrcode";

interface ScanViewProps {
  onSaveItem: (item: Omit<InventoryItem, "id" | "dateAdded"> & { dateAdded?: string }) => void;
  onNavigateToTab: (tab: string) => void;
}

const PRESETS = [
  { name: "Organic Speckled Banana", label: "🍌 Banana", search: "banana" },
  { name: "Vine Tomato", label: "🍅 Vine Tomato", search: "tomato" },
  { name: "Crisp Honeycrisp Apple", label: "🍎 Apple", search: "apple" },
  { name: "Fresh Atlantic Salmon", label: "🐟 Salmon", search: "salmon" },
  { name: "Premium Chicken Breast", label: "🥩 Chicken Breast", search: "chicken" },
  { name: "Whole Milk Bottle", label: "🥛 Whole Milk", search: "milk" }
];

export default function ScanView({ onSaveItem, onNavigateToTab }: ScanViewProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [activeScanner, setActiveScanner] = useState<"camera" | "file" | "barcode" | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [loadingPhrase, setLoadingPhrase] = useState("Initializing optical scanner...");
  const [customPurchaseDate, setCustomPurchaseDate] = useState(new Date().toISOString().split("T")[0]);
  const [customExpiryDays, setCustomExpiryDays] = useState<number | "">("");

  // Barcode State
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Dynamic Loading Phrases during scanning animation
  useEffect(() => {
    if (!analyzing) return;
    const phrases = [
      "Detecting food shape & contours...",
      "Analyzing skin discoloration & blemishes...",
      "Inspecting texture elasticity...",
      "Estimating moisture retention...",
      "Evaluating chlorophyll/oxidation markers...",
      "Calculating expected shelf life...",
      "Generating customized culinary advice..."
    ];
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % phrases.length;
      setLoadingPhrase(phrases[index]);
    }, 1500);

    return () => clearInterval(interval);
  }, [analyzing]);

  // Handle camera activation
  const startCamera = async () => {
    setActiveScanner("camera");
    setAnalysisResult(null);
    setScannedBarcode(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" },
        audio: false 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Failed to access camera:", err);
      alert("Could not access camera. Falling back to File Upload mode.");
      setActiveScanner("file");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, [cameraStream]);

  // Capture image from video stream
  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      
      if (ctx) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const base64Image = canvas.toDataURL("image/jpeg");
        // Remove standard base64 prefix
        const rawBase64 = base64Image.split(",")[1];
        
        stopCamera();
        setActiveScanner(null);
        analyzeFoodImage(rawBase64, "image/jpeg");
      }
    }
  };

  // Handle local file uploads
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const rawBase64 = base64String.split(",")[1];
        analyzeFoodImage(rawBase64, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  // Trigger optical analysis via backend express server (proxies to Gemini)
  const analyzeFoodImage = async (base64Data: string, mimeType: string, barcode?: string) => {
    setAnalyzing(true);
    try {
      const response = await fetch("/api/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64Data,
          mimeType: mimeType,
          barcode: barcode
        })
      });

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const result = await response.json();
      setAnalysisResult(result);
    } catch (err) {
      console.error("Error analyzing image:", err);
      alert("AI analysis error. Running offline fallback demonstration database.");
      // Fallback
      runMockAnalysis(barcode || "apple");
    } finally {
      setAnalyzing(false);
    }
  };

  // Run instant Mock Analysis using fallback server templates
  const runMockAnalysis = (searchKey: string) => {
    setAnalyzing(true);
    setTimeout(async () => {
      try {
        const response = await fetch("/api/analyze-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ barcode: searchKey })
        });
        const result = await response.json();
        setAnalysisResult(result);
      } catch (e) {
        console.error("Local mock server error:", e);
      } finally {
        setAnalyzing(false);
      }
    }, 1500);
  };

  // Barcode integration with Html5QrcodeScanner
  useEffect(() => {
    if (activeScanner !== "barcode") return;

    // Wait for element to render
    const timer = setTimeout(() => {
      try {
        const scanner = new Html5QrcodeScanner(
          "barcode-reader-container",
          { 
            fps: 10, 
            qrbox: { width: 250, height: 150 },
            rememberLastUsedCamera: true
          },
          false
        );

        scanner.render(
          (decodedText) => {
            setScannedBarcode(decodedText);
            scanner.clear();
            setActiveScanner(null);
            // Analyze the barcode
            analyzeFoodImage("", "image/jpeg", decodedText);
          },
          (error) => {
            // Silence noisy logs
          }
        );

        return () => {
          scanner.clear().catch(e => console.warn("Failed clearing barcode scanner", e));
        };
      } catch (err) {
        console.error("Failed to initialize barcode scanner:", err);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [activeScanner]);

  // Handle saving result to local state
  const handleSave = () => {
    if (!analysisResult) return;

    const days = customExpiryDays !== "" ? Number(customExpiryDays) : null;
    let modifiedResult = { ...analysisResult };

    if (days !== null) {
      // User entered custom days, override refrigerator days as main indicator
      modifiedResult.shelfLife = {
        ...modifiedResult.shelfLife,
        refrigeratedDays: days
      };
    }

    onSaveItem({
      ...modifiedResult,
      dateAdded: new Date(customPurchaseDate).toISOString()
    });
    
    // Reset scanner
    setAnalysisResult(null);
    setScannedBarcode(null);
    onNavigateToTab("inventory");
  };

  return (
    <div className="space-y-6 pb-24">
      
      {/* Tab Header */}
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
          Optical Quality Scanner
        </span>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 mt-2">Scan Food Item</h1>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">Estimate quality indicators, storage life, and nutrition scores instantly using AI computer vision.</p>
      </div>

      {/* Main scanning interface */}
      {!analyzing && !analysisResult && !activeScanner && (
        <div className="space-y-6">
          
          {/* Main Visual Drag and Drop / Option Box */}
          <div className="bg-white border-2 border-dashed border-slate-200 p-8 rounded-3xl flex flex-col items-center justify-center text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100/50 flex items-center justify-center text-emerald-600 shadow-inner">
              <Camera className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Use Device Camera</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
                Capture a high-definition close-up image of the item under clear kitchen lighting.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs pt-2">
              <button 
                onClick={startCamera}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center shadow-md shadow-emerald-100 active:scale-95 transition-transform"
              >
                <Camera className="w-4 h-4 mr-2" /> Start Camera
              </button>

              <label className="flex-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center cursor-pointer shadow-sm active:scale-95 transition-transform">
                <Upload className="w-4 h-4 mr-2" /> Upload Photo
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                  className="hidden" 
                />
              </label>
            </div>
            
            <button 
              onClick={() => setActiveScanner("barcode")}
              className="text-xs font-extrabold text-emerald-600 hover:text-emerald-700 hover:underline flex items-center space-x-1 pt-1"
            >
              <Scan className="w-3.5 h-3.5 mr-1" />
              <span>Or Scan Package Barcode</span>
            </button>
          </div>

          {/* Instant Demo Presets Tray - Critical helper for immediate review */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/60 shadow-sm space-y-3">
            <div className="flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Iframe Demo / Fast Testing Presets</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              No real food nearby? Select a preset below to trigger instant AI food science diagnostics:
            </p>
            
            <div className="grid grid-cols-2 gap-2.5 pt-1.5">
              {PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => runMockAnalysis(p.search)}
                  className="bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-200 border border-slate-100 p-2.5 rounded-xl text-xs font-bold text-slate-700 flex items-center space-x-2 transition-all active:scale-95"
                >
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Camera Live Preview and Capture controls */}
      {activeScanner === "camera" && (
        <div className="bg-black rounded-3xl overflow-hidden relative shadow-2xl aspect-[4/3] max-w-md mx-auto">
          <video 
            ref={videoRef} 
            playsInline 
            muted 
            className="w-full h-full object-cover" 
          />
          
          {/* Laser scanning target lines overlay */}
          <div className="absolute inset-0 border-[3px] border-emerald-500/20 m-6 rounded-2xl pointer-events-none flex flex-col justify-between">
            <div className="w-8 h-8 border-t-4 border-l-4 border-emerald-400 absolute top-0 left-0 rounded-tl" />
            <div className="w-8 h-8 border-t-4 border-r-4 border-emerald-400 absolute top-0 right-0 rounded-tr" />
            <div className="w-8 h-8 border-b-4 border-l-4 border-emerald-400 absolute bottom-0 left-0 rounded-bl" />
            <div className="w-8 h-8 border-b-4 border-r-4 border-emerald-400 absolute bottom-0 right-0 rounded-br" />
            <div className="absolute left-0 right-0 h-0.5 bg-emerald-400 shadow-[0_0_12px_#34d399] animate-scan top-0" />
          </div>

          {/* Capture Controls */}
          <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center space-x-6 z-20">
            <button 
              onClick={() => { stopCamera(); setActiveScanner(null); }}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-md p-3 rounded-full text-white transition-all active:scale-95"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            
            <button 
              onClick={captureImage}
              className="w-16 h-16 rounded-full bg-white border-4 border-emerald-500 flex items-center justify-center shadow-lg active:scale-90 transition-transform"
              aria-label="Capture photo"
            >
              <div className="w-11 h-11 rounded-full bg-emerald-500 hover:bg-emerald-600 transition-colors" />
            </button>

            <div className="w-11 h-11" /> {/* Spacer */}
          </div>
        </div>
      )}

      {/* Barcode scanner live widget */}
      {activeScanner === "barcode" && (
        <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-sm space-y-4 max-w-md mx-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800">Scan Product Barcode</h3>
            <button 
              onClick={() => setActiveScanner(null)}
              className="text-xs text-rose-500 font-bold"
            >
              Cancel
            </button>
          </div>
          
          <div id="barcode-reader-container" className="overflow-hidden rounded-2xl border border-slate-100" />
          
          <p className="text-[11px] text-gray-400 text-center leading-normal">
            Align the grocery item barcode inside the scanning window. The app will search expiry and storage rules automatically.
          </p>
        </div>
      )}

      {/* Analyzing / Loading State animation */}
      {analyzing && (
        <div className="bg-white p-10 rounded-3xl border border-emerald-50 flex flex-col items-center justify-center text-center space-y-6 shadow-sm min-h-[300px]">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-emerald-100 border-t-emerald-500 animate-spin" />
            <Sparkles className="w-8 h-8 text-emerald-500 absolute top-6 left-6 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h3 className="text-base font-black text-emerald-950 animate-pulse">Running FreshScan Diagnostics</h3>
            <p className="text-xs text-gray-500 font-mono tracking-tight font-medium h-5">
              {loadingPhrase}
            </p>
          </div>
        </div>
      )}

      {/* Diagnostics / Analysis Outcome Results Cards Sheet */}
      {analysisResult && (
        <div className="space-y-6">
          
          {/* Top Header Card - Main Freshness Radial Dial */}
          <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                analysisResult.buyAvoidRecommendation === "Avoid" || analysisResult.buyAvoidRecommendation === "Discard"
                  ? "bg-rose-50 text-rose-600"
                  : analysisResult.buyAvoidRecommendation === "Use Soon"
                    ? "bg-amber-50 text-amber-600"
                    : "bg-emerald-50 text-emerald-600"
              }`}>
                {analysisResult.buyAvoidRecommendation} Recommended
              </span>
              
              <h2 className="text-xl font-extrabold text-gray-900">{analysisResult.name}</h2>
              <p className="text-xs text-gray-400 font-medium capitalize">
                Category: **{analysisResult.category}** • AI Confidence Score: **{analysisResult.confidenceScore}%**
              </p>
            </div>

            {/* Radial freshness progress ring */}
            <div className="relative shrink-0 w-24 h-24 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle 
                  cx="48" 
                  cy="48" 
                  r="40" 
                  stroke="#f1f5f9" 
                  strokeWidth="8" 
                  fill="transparent" 
                />
                <circle 
                  cx="48" 
                  cy="48" 
                  r="40" 
                  stroke={
                    analysisResult.freshnessPercentage <= 30 
                      ? "#f43f5e" 
                      : analysisResult.freshnessPercentage <= 70 
                        ? "#f59e0b" 
                        : "#10b981"
                  } 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - analysisResult.freshnessPercentage / 100)}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-xl font-black text-gray-800">{analysisResult.freshnessPercentage}%</span>
                <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Fresh</p>
              </div>
            </div>
          </div>

          {/* Visual indicators check list */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 flex items-center">
              <Activity className="w-3.5 h-3.5 mr-1 text-emerald-500" />
              Observed Quality Indicators
            </h3>
            <div className="flex flex-wrap gap-2">
              {analysisResult.visualIndicators.map((ind: string, i: number) => (
                <span 
                  key={i} 
                  className="bg-slate-50 border border-slate-100 text-gray-700 text-xs px-3 py-1.5 rounded-xl font-medium"
                >
                  ✓ {ind}
                </span>
              ))}
            </div>
          </div>

          {/* Storage & Environment recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Storage Advice */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 flex items-center">
                <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                Storage Architecture
              </h3>
              
              <div className="space-y-3.5">
                <div className="flex items-start space-x-3 text-xs">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">Ideal Location</h4>
                    <p className="text-gray-500 mt-0.5">{analysisResult.storageRecommendations.location}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-xs">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <Droplet className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">Relative Humidity</h4>
                    <p className="text-gray-500 mt-0.5">{analysisResult.storageRecommendations.humidity}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-xs">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <Plus className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">Perfect Container</h4>
                    <p className="text-gray-500 mt-0.5">{analysisResult.storageRecommendations.container}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-xs">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <Info className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">Washing Advice</h4>
                    <p className="text-gray-500 mt-0.5">{analysisResult.storageRecommendations.washingAdvice}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Shelf Life expectations */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                Predicted Storage Lifespans
              </h3>
              
              <div className="space-y-4">
                {/* Room Temp */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-gray-700">Counter / Room Temp</span>
                    <span className="text-gray-500">{analysisResult.shelfLife.roomTempDays} Days</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-400 h-full rounded-full" 
                      style={{ width: `${Math.min(100, (analysisResult.shelfLife.roomTempDays / 14) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Refrigerated */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-gray-700">Refrigerated</span>
                    <span className="text-emerald-600">{analysisResult.shelfLife.refrigeratedDays} Days</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full" 
                      style={{ width: `${Math.min(100, (analysisResult.shelfLife.refrigeratedDays / 14) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Frozen */}
                {analysisResult.shelfLife.frozenDays > 0 && (
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-gray-700">Deep Freeze</span>
                      <span className="text-teal-600">{analysisResult.shelfLife.frozenDays} Days</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-teal-500 h-full rounded-full" 
                        style={{ width: `${Math.min(100, (analysisResult.shelfLife.frozenDays / 180) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Expiry Customization selector */}
              <div className="border-t border-slate-100 pt-3.5 space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">
                  Override Shelf Life (Days)
                </label>
                <input 
                  type="number"
                  value={customExpiryDays}
                  onChange={(e) => setCustomExpiryDays(e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder={`Default: ${analysisResult.shelfLife.refrigeratedDays || analysisResult.shelfLife.roomTempDays} Days`}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2 text-xs font-medium focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Nutrition Retention Scores */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 flex items-center justify-between">
              <span className="flex items-center">
                <Flame className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                Nutritional Integrity Score
              </span>
              <span className="text-emerald-600 font-extrabold">{analysisResult.nutrients.overallNutritionScore}% Retained</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                <span className="text-[10px] text-gray-400 font-black uppercase">Vitamin C</span>
                <p className="text-sm font-bold text-gray-800 mt-0.5">{analysisResult.nutrients.vitaminC}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                <span className="text-[10px] text-gray-400 font-black uppercase">Fiber Content</span>
                <p className="text-sm font-bold text-gray-800 mt-0.5">{analysisResult.nutrients.fiber}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                <span className="text-[10px] text-gray-400 font-black uppercase">Protein Factor</span>
                <p className="text-sm font-bold text-gray-800 mt-0.5">{analysisResult.nutrients.protein}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                <span className="text-[10px] text-gray-400 font-black uppercase">Minerals & Trace</span>
                <p className="text-sm font-bold text-gray-800 mt-0.5">{analysisResult.nutrients.minerals}</p>
              </div>
            </div>
          </div>

          {/* Waste reduction tips */}
          <div className="bg-emerald-50/40 p-5 rounded-3xl border border-emerald-100/50 space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-800 flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              FreshScan Waste Diversion Strategy
            </h4>
            <p className="text-xs leading-relaxed text-emerald-950/80 font-medium">
              {analysisResult.wasteReductionTip}
            </p>
          </div>

          {/* Form Actions for Saving */}
          <div className="bg-white p-5 rounded-3xl border border-emerald-100 shadow-sm space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">
                  Purchase / Log Date
                </label>
                <input 
                  type="date"
                  value={customPurchaseDate}
                  onChange={(e) => setCustomPurchaseDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-800 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex items-end">
                <button 
                  onClick={handleSave}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center shadow-md shadow-emerald-500/10 active:scale-95 transition-transform"
                >
                  <PackageCheck className="w-4 h-4 mr-1.5" /> Save Item
                </button>
              </div>
            </div>
          </div>

          {/* Critical Food Safety & AI Estimation Warning Disclosure */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/80 flex items-start space-x-2.5">
            <AlertTriangle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
            <div className="text-[10px] leading-normal text-gray-400 space-y-1">
              <p className="font-extrabold text-rose-950">CRITICAL SAFETY INVARIANT:</p>
              <p>
                All freshness indicators, decay estimates, and storage periods are generated by predictive artificial intelligence. Actual shelf life is heavily dependent on specific kitchen and container variables.
              </p>
              <p className="font-semibold text-gray-500">
                Always visually inspect and smell items before preparing. If any signs of mold, off-odor, or organic spoilage are detected, discard immediately, regardless of predicted shelf life dates.
              </p>
            </div>
          </div>

          {/* Try Again controls */}
          <div className="flex justify-center pt-2">
            <button 
              onClick={() => { setAnalysisResult(null); setScannedBarcode(null); }}
              className="text-xs font-bold text-gray-400 hover:text-gray-600 flex items-center space-x-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> <span>Reset & Scan New Item</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
