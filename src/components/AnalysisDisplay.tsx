import { motion } from "motion/react";
import { Leaf, Droplet, Sun, ClipboardList, Lightbulb, AlertTriangle, Sparkles } from "lucide-react";
import { PlantAnalysis } from "../types";

interface AnalysisDisplayProps {
  analysis: PlantAnalysis;
  imageUrl?: string;
}

export default function AnalysisDisplay({ analysis, imageUrl }: AnalysisDisplayProps) {
  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4 w-full"
      id="plant-analysis-container"
    >
      {/* Hero Header with exact alignment to Vibrant Palette */}
      <motion.div
        variants={itemVariants}
        className="bg-white p-5 rounded-[2rem] shadow-sm border border-green-50 flex flex-col gap-3"
        id="plant-hero-card"
      >
        <div className="flex justify-between items-start gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-black text-green-950 uppercase tracking-tight leading-tight break-words">
              {analysis.plantName}
            </h2>
            <span className="text-xs text-green-600 font-semibold italic mt-0.5 block leading-tight">
              Botany Match Confirmed
            </span>
          </div>

          <div className="bg-green-100/70 border border-green-200 px-2.5 py-1 rounded-xl text-[10px] font-bold text-green-800 shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-green-600 shrink-0 animate-pulse" />
            <span>{analysis.confidence} Match</span>
          </div>
        </div>

        {imageUrl && (
          <div className="w-full h-40 rounded-2xl overflow-hidden shadow-inner border border-green-50 mt-1">
            <img
              src={imageUrl}
              alt={analysis.plantName}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        )}
      </motion.div>

      {/* Primary requirements (Water & Sun in Bento style grid aligned with Vibrant Palette) */}
      <div className="grid grid-cols-2 gap-3">
        {/* Watering requirements */}
        <motion.div
          variants={itemVariants}
          className="bg-green-50 p-4 rounded-2xl border border-green-100 flex flex-col justify-between"
          id="watering-card"
        >
          <div className="flex items-center gap-2 mb-2 text-green-700 shrink-0">
            <Droplet className="w-4 h-4 fill-current text-green-600" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider">Watering</span>
          </div>
          <p className="text-xs font-semibold text-emerald-950 leading-relaxed line-clamp-4">
            {analysis.wateringNeeds}
          </p>
        </motion.div>

        {/* Sunlight requirements */}
        <motion.div
          variants={itemVariants}
          className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex flex-col justify-between"
          id="sunlight-card"
        >
          <div className="flex items-center gap-2 mb-2 text-orange-700 shrink-0">
            <Sun className="w-4 h-4 fill-current text-orange-600" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider">Sunlight</span>
          </div>
          <p className="text-xs font-semibold text-neutral-900 leading-relaxed line-clamp-4">
            {analysis.sunlightRequirements}
          </p>
        </motion.div>
      </div>

      {/* Care instructions / checklist formatted per Design */}
      <motion.div
        variants={itemVariants}
        className="bg-white p-5 rounded-[2rem] border border-green-50 shadow-sm"
        id="care-checklist-card"
      >
        <div className="flex items-center gap-2 border-b border-green-50 pb-2.5 mb-3">
          <ClipboardList className="w-4 h-4 text-green-600" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#1A301A]">Care Guidelines</h3>
        </div>

        <ul className="space-y-2">
          {analysis.careInstructions.map((instruction, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 bg-neutral-50/50 p-2.5 rounded-xl border border-neutral-100/30"
            >
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-green-100 text-green-800 text-[10px] font-black shrink-0 mt-0.5">
                {index + 1}
              </span>
              <span className="text-neutral-700 text-xs leading-relaxed">{instruction}</span>
            </li>
          ))}
        </ul>
      </motion.div>

      {/* Interesting Fact card styled as Dynamic Blue Card exactly like Design */}
      <motion.div
        variants={itemVariants}
        className="bg-blue-50 p-4 rounded-2xl border border-blue-100 relative overflow-hidden"
        id="interesting-fact-card"
      >
        <div className="absolute right-0 bottom-0 text-blue-200/20 pointer-events-none translate-x-4 translate-y-4">
          <Leaf className="w-20 h-20" />
        </div>
        
        <p className="text-[10px] font-bold text-blue-600 uppercase mb-1 flex items-center gap-1">
          <Lightbulb className="w-3.5 h-3.5 text-blue-500 fill-current/10" />
          <span>Did you know?</span>
        </p>
        <p className="text-xs text-blue-900 leading-relaxed font-sans font-medium">
          {analysis.interestingFact}
        </p>
      </motion.div>

      {/* Mandatory Accurate Identification Disclaimer */}
      <motion.div
        variants={itemVariants}
        className="bg-neutral-50 border border-neutral-200 rounded-xl p-3.5 flex gap-2.5 text-zinc-500"
        id="plant-identification-disclaimer"
      >
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <p className="text-[9px] leading-relaxed italic">
          Disclaimer: AI identification may not always be accurate. When handling unfamiliar plants, cross-reference with traditional botanical resources.
        </p>
      </motion.div>
    </motion.div>
  );
}
