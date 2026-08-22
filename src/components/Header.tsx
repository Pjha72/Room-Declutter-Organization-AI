import React from 'react';
import { Sparkles, LayoutGrid, CheckCircle2, MessageSquareText, HelpCircle } from 'lucide-react';

interface HeaderProps {
  analyzedCount: number;
  completedTasksCount: number;
  totalTasksCount: number;
  onOpenChat: () => void;
  onOpenDecisionHelper: () => void;
  onNewScan: () => void;
  savedRoomsCount: number;
  onViewSavedRooms: () => void;
  selectedModel: string;
  onSelectModel: (model: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  analyzedCount,
  completedTasksCount,
  totalTasksCount,
  onOpenChat,
  onOpenDecisionHelper,
  onNewScan,
  savedRoomsCount,
  onViewSavedRooms,
  selectedModel,
  onSelectModel,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-[#E5E2DB] text-[#434343] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3 cursor-pointer group" onClick={onNewScan}>
          <div className="w-10 h-10 bg-[#7D8471] rounded-xl flex items-center justify-center text-white shadow-xs group-hover:bg-[#6A705F] transition-colors">
            <div className="w-4 h-4 border-2 border-white rounded-xs"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-serif font-semibold tracking-tight text-[#4A4F41]">
                ClutterFree <span className="italic font-light text-[#7D8471]">AI</span>
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#7D8471]/10 text-[#7D8471] font-bold uppercase tracking-wider border border-[#7D8471]/20 hidden sm:inline-block">
                Natural Living
              </span>
            </div>
            <p className="text-xs text-[#8A857C] hidden sm:block">Mindful Visual Room Organization & Decluttering Coach</p>
          </div>
        </div>

        {/* Middle Stats & Model */}
        <div className="hidden md:flex items-center gap-3 text-xs">
          {totalTasksCount > 0 && (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE7E0] border border-[#D1CEC7] text-[#4A4F41] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#7D8471]" />
              <span>
                Progress: <strong className="text-[#7D8471]">{completedTasksCount}</strong>/{totalTasksCount} items
              </span>
            </div>
          )}

          {/* Model selector pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5E2DB] text-[#7A756D] shadow-2xs">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-[#A39E93]">Model:</span>
            <select
              value={selectedModel}
              onChange={(e) => onSelectModel(e.target.value)}
              className="bg-transparent text-[#4A4F41] font-medium focus:outline-none cursor-pointer text-xs"
            >
              <option value="gemini-3.1-pro-preview" className="bg-[#F7F5F2] text-[#4A4F41]">
                gemini-3.1-pro-preview
              </option>
              <option value="gemini-3.5-flash" className="bg-[#F7F5F2] text-[#4A4F41]">
                gemini-3.5-flash
              </option>
            </select>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {savedRoomsCount > 0 && (
            <button
              onClick={onViewSavedRooms}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-[#EAE7E0]/60 text-[#4A4F41] text-xs font-medium border border-[#D1CEC7] transition-all flex items-center gap-1.5 shadow-2xs"
              title="View all saved room spaces"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#7D8471]" />
              <span className="hidden sm:inline">Spaces</span> ({savedRoomsCount})
            </button>
          )}

          <button
            onClick={onOpenDecisionHelper}
            className="px-3.5 py-2 rounded-full bg-white hover:bg-[#EAE7E0]/60 text-[#4A4F41] text-xs font-medium border border-[#D1CEC7] transition-all flex items-center gap-1.5 shadow-2xs"
            title="Interactive Keep or Toss Decision Guide"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#7D8471]" />
            <span className="hidden sm:inline">Keep or Toss?</span>
          </button>

          <button
            onClick={onOpenChat}
            className="px-4 py-2 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white text-xs font-medium shadow-sm transition-all flex items-center gap-2"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Coach Chat</span>
          </button>
        </div>
      </div>
    </header>
  );
};

