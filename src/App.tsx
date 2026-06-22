import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Leaf,
  Camera,
  Upload,
  RefreshCw,
  AlertCircle,
  X,
  Sparkles,
  ArrowLeft
} from "lucide-react";

import { PlantAnalysis, ScanHistoryItem } from "./types";
import CameraViewfinder from "./components/CameraViewfinder";
import AnalysisDisplay from "./components/AnalysisDisplay";
import HistoryList from "./components/HistoryList";

export default function App() {
  // Application State
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<PlantAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  
  // Custom cycling loading message text
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const loadingMessages = [
    "Analyzing leaf patterns...",
    "Comparing botanical databases...",
    "Assessing sunlight & hydration needs...",
    "Synthesizing customized care directives...",
    "Finalizing garden guide profiles..."
  ];

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load Scan History from localStorage on mount
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem("plantpal_history");
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to load plant history from localStorage", e);
    }
  }, []);

  // Sync loading messages while analyzing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAnalyzing) {
      setLoadingMessageIndex(0);
      interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  // Helper: Save scan entry to history
  const saveToHistory = (result: PlantAnalysis, imageBase64: string) => {
    try {
      const newScan: ScanHistoryItem = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(7),
        timestamp: new Date().toISOString(),
        image: imageBase64,
        result
      };

      const updatedHistory = [newScan, ...history].slice(0, 30); // Cap at latest 30 items
      setHistory(updatedHistory);
      localStorage.setItem("plantpal_history", JSON.stringify(updatedHistory));
    } catch (e) {
      console.error("Failed to update scan history in storage", e);
    }
  };

  // Action: Select item from history
  const handleSelectHistoryItem = (item: ScanHistoryItem) => {
    setSelectedImage(item.image);
    setAnalysisResult(item.result);
    setError(null);
    setIsCameraActive(false);
  };

  // Action: Delete item from history
  const handleDeleteHistoryItem = (id: string) => {
    const updatedHistory = history.filter((item) => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem("plantpal_history", JSON.stringify(updatedHistory));
  };

  // Action: Clear entire history log
  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear your plant scan history?")) {
      setHistory([]);
      localStorage.removeItem("plantpal_history");
    }
  };

  // Handle file input submissions
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // Helper to convert file to dataurl base64
  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, or WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === "string") {
        setSelectedImage(e.target.result);
        setAnalysisResult(null); // Reset old evaluations
      } else {
        setError("Could not read the selected image file. Please attempt another choice.");
      }
    };
    reader.readAsDataURL(file);
  };

  // Drag and drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setError(null);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // API Call: Analyze plant
  const handleAnalyzePlant = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze-plant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ image: selectedImage })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server returned error code ${response.status}`);
      }

      const parsedJSON: PlantAnalysis = await response.json();
      setAnalysisResult(parsedJSON);
      saveToHistory(parsedJSON, selectedImage);

    } catch (err: any) {
      console.error("Analysis API failed:", err);
      setError(err.message || "We encountered a network error while connecting to PlantPal AI.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Action: Reset image state for a brand new evaluation
  const handleReset = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
    setError(null);
    setIsCameraActive(false);
  };

  return (
    <div className="min-h-screen bg-[#E8F2E8] font-sans text-[#1A301A] flex items-center justify-center p-0 sm:p-6 md:p-8">
      
      {/* Smartphone mockup layout centered */}
      <div 
        className="w-full h-screen sm:h-[820px] sm:max-h-[92vh] sm:w-[380px] bg-white sm:rounded-[3rem] shadow-2xl overflow-hidden flex flex-col sm:border-[10px] sm:border-[#1A301A] relative"
        id="phone-frame-mockup"
      >
        {/* Notch container */}
        <div className="h-6 w-32 bg-[#1A301A] absolute top-0 left-1/2 -translate-x-1/2 rounded-b-2xl z-20 hidden sm:block"></div>

        {/* Dynamic Navigation Header */}
        <header className="p-4 pt-6 sm:pt-8 shrink-0 flex justify-between items-center border-b border-green-50 bg-white">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 hover:opacity-85 transition-opacity"
            id="brand-logo-btn"
          >
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-white font-bold shadow-md shadow-green-200">
              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                <path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-green-800 font-sans leading-tight">PlantPal AI</h1>
              <span className="text-[8px] text-[#1A301A]/60 font-bold uppercase tracking-wider block">Homecare Botanist</span>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            {isAnalyzing ? (
              <>
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-[9px] uppercase font-black tracking-wider text-gray-400">Analyzing</span>
              </>
            ) : isCameraActive ? (
              <>
                <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
                <span className="text-[9px] uppercase font-black tracking-wider text-red-500">Camera Live</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                <span className="text-[9px] uppercase font-black tracking-wider text-gray-400">Ready</span>
              </>
            )}
          </div>
        </header>

        {/* Scrollable central viewport inside smartphone simulator */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5 bg-[#fafcfa] flex flex-col justify-start">
          
          <AnimatePresence mode="wait">
            
            {/* CAMERA VIEWER */}
            {isCameraActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                key="camera-viewfinder"
                className="w-full"
              >
                <CameraViewfinder
                  onCapture={(base64) => {
                    setSelectedImage(base64);
                    setAnalysisResult(null);
                    setIsCameraActive(false);
                  }}
                  onClose={() => setIsCameraActive(false)}
                />
              </motion.div>
            )}

            {/* WELCOME INTAKE MENU (DND AND PHOTO SELECTION) */}
            {!isCameraActive && !selectedImage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                key="welcome-menu"
                className="space-y-5 flex-1 flex flex-col justify-center"
              >
                {/* Greetings */}
                <div className="text-center space-y-1.5 px-2">
                  <h2 className="text-lg font-black text-green-950 uppercase tracking-tight leading-tight">
                    Instant Care Guide
                  </h2>
                  <p className="text-xs text-[#1A301A]/60 font-medium leading-relaxed max-w-[280px] mx-auto">
                    Capture or upload a picture of any plant to generate a clinical identification and step-by-step hydration calendar.
                  </p>
                </div>

                {/* Drag and Drop Box */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-[2.5rem] p-7 text-center cursor-pointer transition-all duration-300 relative overflow-hidden group
                    ${isDragOver 
                      ? "border-green-500 bg-green-50/70 scale-[0.99]" 
                      : "border-green-200 bg-white hover:border-green-400 hover:shadow-lg hover:shadow-green-950/5"
                    }`}
                  id="image-dropzone-box"
                >
                  <input
                    type="file"
                    id="plant-file-input"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />

                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-green-50 border border-green-100 flex items-center justify-center text-green-700 shadow-sm relative group-hover:bg-green-600 group-hover:text-white transition-all duration-300">
                      <Upload className="w-5 h-5 animate-bounce" />
                    </div>
                    
                    <div>
                      <span className="text-xs font-bold text-[#1A301A] block uppercase tracking-wide">
                        Choose From Library
                      </span>
                      <span className="text-[10px] text-zinc-400 font-semibold block mt-0.5 uppercase tracking-wide">
                        or drop photo here
                      </span>
                    </div>
                  </div>
                </div>

                {/* Primary Camera Action Button */}
                <button
                  onClick={() => setIsCameraActive(true)}
                  id="activate-camera-large-btn"
                  className="w-full py-3.5 px-6 bg-green-600 hover:bg-green-700 active:scale-95 text-white font-bold rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-green-200 transition-all duration-150 cursor-pointer"
                >
                  <Camera className="w-4.5 h-4.5 shrink-0" />
                  <span className="text-xs uppercase tracking-wider font-extrabold">Open Cam Viewfinder</span>
                </button>
              </motion.div>
            )}

            {/* LIVE WORKING PHOTO AND DATA OUTCOMES */}
            {!isCameraActive && selectedImage && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                key="image-focused"
                className="space-y-4"
              >
                {/* Image focused container */}
                <div className="relative rounded-[2rem] overflow-hidden bg-white border border-green-50 shadow-md" id="attached-image-viewport">
                  <img
                    src={selectedImage}
                    alt="Current evaluation plant target"
                    className="w-full h-44 object-cover"
                    referrerPolicy="no-referrer"
                  />

                  {/* Overlaid Close icon */}
                  {!isAnalyzing && (
                    <button
                      onClick={handleReset}
                      id="discard-photo-btn"
                      className="absolute top-2.5 right-2.5 w-7 h-7 flex items-center justify-center bg-black/60 hover:bg-black/80 text-white rounded-full border border-white/20 transition-all"
                      title="Clear image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}

                  {/* Stamp */}
                  {analysisResult && !isAnalyzing && (
                    <div className="absolute bottom-2.5 left-2.5 bg-green-900 text-white px-2.5 py-1 rounded-xl flex items-center gap-1 text-[9px] font-black uppercase tracking-wider border border-green-800">
                      <Sparkles className="w-3 h-3 text-green-300" />
                      <span>Match Complete</span>
                    </div>
                  )}
                </div>

                {/* Error Box */}
                {error && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl p-3.5 flex gap-2.5 shadow-sm" id="app-error-display">
                    <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                    <div className="text-[11px] leading-relaxed space-y-0.5">
                      <p className="font-bold">Horticultural Alert:</p>
                      <p className="text-rose-800 font-medium">{error}</p>
                    </div>
                  </div>
                )}

                {/* Loading indicator card */}
                {isAnalyzing && (
                  <div className="bg-white border border-green-100 rounded-[2rem] p-7 flex flex-col items-center justify-center text-center gap-3 shadow-md" id="botanist-loader-panel">
                    <div className="relative w-10 h-10">
                      <div className="absolute inset-0 border-3 border-green-100 rounded-full" />
                      <div className="absolute inset-0 border-3 border-green-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                    
                    <div className="space-y-0.5">
                      <h3 className="text-xs font-black uppercase tracking-widest text-green-950">AI Botanist Working</h3>
                      <p className="text-[9px] text-[#1A301A]/60 font-bold uppercase tracking-wider h-3 flex items-center justify-center">
                        {loadingMessages[loadingMessageIndex]}
                      </p>
                    </div>
                  </div>
                )}

                {/* Action buttons list */}
                {!analysisResult && !isAnalyzing && (
                  <div className="flex gap-2">
                    <button
                      onClick={handleReset}
                      id="retake-photo-secondary-btn"
                      className="flex-1 py-3 bg-white border border-green-200 hover:border-green-300 hover:bg-green-50/20 text-green-800 font-bold text-[10px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 transition-all duration-150"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Change</span>
                    </button>

                    <button
                      onClick={handleAnalyzePlant}
                      id="submit-analysis-btn"
                      className="flex-2 py-3 bg-green-600 hover:bg-green-700 active:scale-95 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-green-200 transition-all duration-150"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-green-200" />
                      <span>Analyze Specimen</span>
                    </button>
                  </div>
                )}

                {/* Display evaluation result */}
                {analysisResult && !isAnalyzing && (
                  <div className="space-y-4">
                    <AnalysisDisplay analysis={analysisResult} />
                    
                    <button
                      onClick={handleReset}
                      id="scan-another-pals-btn"
                      className="w-full py-3.5 text-xs font-extrabold uppercase tracking-wider text-white bg-green-600 hover:bg-green-700 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-green-100 active:scale-95 transition-all duration-150"
                    >
                      <Leaf className="w-4 h-4" />
                      <span>Identify New Specimen</span>
                    </button>
                  </div>
                )}

              </motion.div>
            )}
          </AnimatePresence>

          {/* HISTORIC SCANS */}
          {!isCameraActive && (
            <AnimatePresence>
              {history.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="pt-2 z-10"
                  key="journals"
                >
                  <HistoryList
                    items={history}
                    onSelectItem={handleSelectHistoryItem}
                    onDeleteItem={handleDeleteHistoryItem}
                    onClearHistory={handleClearHistory}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          )}

        </div>

        {/* Footer dynamic element info */}
        <footer className="py-3 bg-white border-t border-green-50 text-center shrink-0">
          <p className="text-[8px] text-zinc-400 font-bold uppercase tracking-widest">© 2026 PlantPal AI</p>
          <div className="h-1.5 w-32 bg-gray-200 rounded-full mx-auto mt-2 hidden sm:block"></div>
        </footer>

      </div>
      
    </div>
  );
}
