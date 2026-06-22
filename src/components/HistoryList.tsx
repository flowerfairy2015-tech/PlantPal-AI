import { ScanHistoryItem } from "../types";
import { History, Calendar, Trash2, ArrowRight } from "lucide-react";

interface HistoryListProps {
  items: ScanHistoryItem[];
  onSelectItem: (item: ScanHistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearHistory: () => void;
}

export default function HistoryList({
  items,
  onSelectItem,
  onDeleteItem,
  onClearHistory
}: HistoryListProps) {
  if (items.length === 0) {
    return null;
  }

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return "Recently";
    }
  };

  return (
    <div className="bg-white border border-green-50 rounded-[2rem] p-5 shadow-sm w-full max-w-md mx-auto" id="plant-scan-history-list">
      <div className="flex items-center justify-between border-b border-green-50 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="bg-green-50 text-green-800 p-2 rounded-xl border border-green-100">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#1A301A]">My Garden Pals</h3>
            <p className="text-[9px] text-[#1A301A]/60 font-semibold uppercase font-sans">Plant Journals</p>
          </div>
        </div>
        
        <button
          onClick={onClearHistory}
          id="clear-history-btn"
          className="text-[10px] uppercase tracking-wider text-rose-500 font-bold hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg border border-transparent transition-all duration-150"
        >
          Clear All
        </button>
      </div>

      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1" id="history-items-scroller">
        {items.map((item) => (
          <div
            key={item.id}
            className="group flex items-center justify-between gap-3 bg-neutral-50/55 hover:bg-green-50/30 border border-neutral-100/40 hover:border-green-100 p-2.5 rounded-2xl transition-all duration-150"
          >
            <button
              onClick={() => onSelectItem(item)}
              className="flex items-center gap-3 text-left flex-1 min-w-0"
              title={`View ${item.result.plantName}`}
            >
              <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 shadow-sm border border-green-100/20">
                <img
                  src={item.image}
                  alt={item.result.plantName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="min-w-0">
                <h4 className="text-xs font-black text-[#1A301A]/90 truncate max-w-[150px] group-hover:text-green-800 transition-colors">
                  {item.result.plantName}
                </h4>
                
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="flex items-center gap-0.5 text-[8px] font-bold text-zinc-400 uppercase">
                    <Calendar className="w-2.5 h-2.5 shrink-0" />
                    <span>{formatDate(item.timestamp)}</span>
                  </div>
                  
                  <span className="text-[8px] font-extrabold text-green-700 bg-green-50/70 border border-green-100 px-1.5 py-0.2 rounded shrink-0">
                    {item.result.confidence} Match
                  </span>
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => onSelectItem(item)}
                className="p-1 text-green-800 bg-green-100/50 hover:bg-green-600 hover:text-white rounded-lg transition-all"
                title="View result"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              
              <button
                onClick={() => onDeleteItem(item.id)}
                className="p-1 hover:bg-rose-50 text-zinc-400 hover:text-rose-600 rounded-lg transition-all"
                title="Delete journal"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
