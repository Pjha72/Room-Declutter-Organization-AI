import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Circle,
  AlertTriangle,
  Clock,
  Sparkles,
  Package,
  Layers,
  HeartHandshake,
  Trash2,
  ArrowRightLeft,
  Compass,
  Printer,
  Copy,
  Check,
  Eye,
  EyeOff,
  Sliders,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  HelpCircle,
  Sparkle,
} from 'lucide-react';
import { RoomAnalysisResult, ClutterZone, PlanStep } from '../types';

interface RoomAnalysisViewerProps {
  analysis: RoomAnalysisResult;
  onUpdateAnalysis: (updated: RoomAnalysisResult) => void;
  onOpenChatWithContext: () => void;
  onOpenDecisionHelper: () => void;
  onNewScan: () => void;
}

export const RoomAnalysisViewer: React.FC<RoomAnalysisViewerProps> = ({
  analysis,
  onUpdateAnalysis,
  onOpenChatWithContext,
  onOpenDecisionHelper,
  onNewScan,
}) => {
  const [activeTab, setActiveTab] = useState<
    'plan' | 'triage' | 'storage' | 'flow' | 'export'
  >('plan');
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [showOverlays, setShowOverlays] = useState(true);
  const [expandedStepIds, setExpandedStepIds] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);

  // Calculate task progress
  const totalSteps = analysis.stepByStepPlan.length;
  const completedSteps = analysis.stepByStepPlan.filter((s) => s.completed).length;

  const totalTriageCount =
    analysis.triageMatrix.keep.length +
    analysis.triageMatrix.donate.length +
    analysis.triageMatrix.discard.length +
    analysis.triageMatrix.relocate.length;

  const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  // Toggle step completion
  const handleToggleStep = (stepId: string) => {
    const updatedSteps = analysis.stepByStepPlan.map((step) => {
      if (step.id === stepId) {
        const nextState = !step.completed;
        if (nextState) {
          confetti({
            particleCount: 40,
            spread: 60,
            origin: { y: 0.7 },
          });
        }
        return { ...step, completed: nextState };
      }
      return step;
    });

    onUpdateAnalysis({
      ...analysis,
      stepByStepPlan: updatedSteps,
    });
  };

  const toggleExpandStep = (stepId: string) => {
    setExpandedStepIds((prev) => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      return next;
    });
  };

  const handleCopyManifesto = () => {
    const text = `
=== ROOM DECLUTTER PLAN: ${analysis.roomName} ===
Clutter Score: ${analysis.clutterScore}/100 (${analysis.clutterRating})
Estimated Time: ${analysis.estimatedMinutesToOrganize} minutes

--- SUMMARY ---
${analysis.summary}

--- ACTION PLAN ---
${analysis.stepByStepPlan.map((s, idx) => `${idx + 1}. [${s.completed ? 'X' : ' '}] ${s.title} (${s.estimatedMinutes}m) - ${s.description}\n   Tip: ${s.tip}`).join('\n\n')}

--- TRIAGE MATRIX ---
KEEP:
${analysis.triageMatrix.keep.map((k) => `• ${k.item} -> ${k.destination} (${k.tip})`).join('\n')}

DONATE:
${analysis.triageMatrix.donate.map((d) => `• ${d.item} -> ${d.suggestedCharity} (Rule: ${d.conditionRule})`).join('\n')}

DISCARD:
${analysis.triageMatrix.discard.map((d) => `• ${d.item} -> ${d.disposalMethod} (${d.reason})`).join('\n')}

RELOCATE:
${analysis.triageMatrix.relocate.map((r) => `• ${r.item} -> Move to ${r.targetRoom} (${r.reason})`).join('\n')}

--- STORAGE RECOMMENDATIONS ---
${analysis.storageRecommendations.map((st) => `• ${st.productType} (${st.estimatedCost}) - Priority: ${st.priority}\n  Purpose: ${st.purpose}\n  DIY Alternative: ${st.diyAlternative}`).join('\n\n')}

--- HABIT & FLOW TIPS ---
${analysis.aestheticAndHabitTips.map((t) => `• ${t}`).join('\n')}
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner & Overview */}
      <div className="bg-white border border-[#E5E2DB] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-[#7D8471]/10 text-[#7D8471] text-[11px] font-bold uppercase tracking-wider border border-[#7D8471]/20">
                {analysis.roomType.replace('_', ' ')}
              </span>
              <span className="text-xs text-[#8A857C]">
                Analyzed on {new Date(analysis.createdAt || Date.now()).toLocaleDateString()}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#4A4F41] tracking-tight">
              {analysis.roomName || 'Room Organization & Decluttering Blueprint'}
            </h2>
            <p className="text-sm text-[#7A756D] mt-2.5 max-w-3xl leading-relaxed">
              {analysis.summary}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={onOpenChatWithContext}
              className="px-5 py-2.5 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white text-xs font-medium shadow-sm transition flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" /> Ask Coach About This Room
            </button>
            <button
              onClick={onNewScan}
              className="px-4 py-2.5 rounded-full bg-[#EAE7E0] hover:bg-[#D1CEC7] text-[#4A4F41] text-xs font-medium border border-[#D1CEC7] transition cursor-pointer"
            >
              Scan Another Room
            </button>
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#E5E2DB]">
          <div className="p-4 rounded-2xl bg-[#F7F5F2] border border-[#E5E2DB]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39E93]">Clutter Rating</div>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span
                className={`text-xl font-serif font-bold ${
                  analysis.clutterRating === 'Minimal'
                    ? 'text-[#65795B]'
                    : analysis.clutterRating === 'Moderate'
                    ? 'text-[#C27848]'
                    : 'text-[#A65246]'
                }`}
              >
                {analysis.clutterRating}
              </span>
              <span className="text-xs text-[#8A857C]">Score: {analysis.clutterScore}/100</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7F5F2] border border-[#E5E2DB]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39E93]">Estimated Time</div>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-xl font-serif font-bold text-[#4A4F41]">
                {analysis.estimatedMinutesToOrganize} min
              </span>
              <span className="text-xs text-[#8A857C] flex items-center gap-0.5">
                <Clock className="w-3 h-3 text-[#7D8471]" /> sprint
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7F5F2] border border-[#E5E2DB]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39E93]">Detected Hotspots</div>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-xl font-serif font-bold text-[#7D8471]">
                {analysis.detectedZones.length} zones
              </span>
              <span className="text-xs text-[#8A857C]">mapped</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7F5F2] border border-[#E5E2DB]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#A39E93]">Plan Progress</div>
            <div className="flex items-baseline gap-2 mt-1.5">
              <span className="text-xl font-serif font-bold text-[#65795B]">{progressPercent}%</span>
              <span className="text-xs text-[#8A857C]">
                {completedSteps}/{totalSteps} steps
              </span>
            </div>
          </div>
        </div>

        {/* Real-time Progress Bar */}
        <div className="mt-5 w-full bg-[#EAE7E0] rounded-full h-2 overflow-hidden border border-[#D1CEC7]">
          <div
            className="bg-[#7D8471] h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Interactive Photo & Clutter Hotspots Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual Room Map */}
        <div className="lg:col-span-7 bg-white border border-[#E5E2DB] rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-serif font-bold text-[#4A4F41] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#7D8471]" />
              Interactive Clutter Heatmap & Hotspots
            </h3>
            <button
              onClick={() => setShowOverlays(!showOverlays)}
              className="px-3 py-1.5 rounded-full bg-[#EAE7E0] hover:bg-[#D1CEC7] text-[#4A4F41] text-xs font-medium border border-[#D1CEC7] flex items-center gap-1.5 transition"
            >
              {showOverlays ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-[#7D8471]" />}
              {showOverlays ? 'Hide Zones' : 'Show Zones'}
            </button>
          </div>

          {/* Photo Canvas Container with Natural Tones Frame */}
          <div className="relative aspect-4/3 w-full bg-[#F7F5F2] rounded-2xl overflow-hidden border-4 border-[#F7F5F2] shadow-xs flex items-center justify-center select-none group">
            <img
              src={analysis.imageUrl}
              alt="Room Space"
              className="w-full h-full object-contain rounded-xl"
            />

            {/* Bounding Box Overlays */}
            {showOverlays &&
              analysis.detectedZones.map((zone, idx) => {
                if (!zone.box2d) return null;
                const [ymin, xmin, ymax, xmax] = zone.box2d;
                const top = `${(ymin / 1000) * 100}%`;
                const left = `${(xmin / 1000) * 100}%`;
                const width = `${((xmax - xmin) / 1000) * 100}%`;
                const height = `${((ymax - ymin) / 1000) * 100}%`;

                const isSelected = selectedZoneId === zone.id;

                const borderColor =
                  zone.severity === 'Critical'
                    ? 'border-[#A65246] bg-[#A65246]/15'
                    : zone.severity === 'Moderate'
                    ? 'border-[#C27848] bg-[#C27848]/15'
                    : 'border-[#7D8471] bg-[#7D8471]/15';

                const badgeColor =
                  zone.severity === 'Critical'
                    ? 'bg-[#A65246] text-white'
                    : zone.severity === 'Moderate'
                    ? 'bg-[#C27848] text-white'
                    : 'bg-[#7D8471] text-white';

                return (
                  <div
                    key={zone.id || idx}
                    onClick={() => setSelectedZoneId(isSelected ? null : zone.id)}
                    style={{ top, left, width, height }}
                    className={`absolute border-2 rounded-xl cursor-pointer transition-all duration-200 ${borderColor} ${
                      isSelected ? 'ring-4 ring-[#7D8471] scale-[1.01] z-20' : 'hover:border-white z-10'
                    }`}
                  >
                    <span
                      className={`absolute -top-3 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold shadow-xs flex items-center gap-1 ${badgeColor}`}
                    >
                      <span>#{idx + 1}</span> {zone.name}
                    </span>
                  </div>
                );
              })}
          </div>

          <p className="text-[11px] text-[#8A857C] mt-3 text-center">
            Click on any highlighted zone above or in the list on the right to inspect identified items.
          </p>
        </div>

        {/* Hotspots Breakdown List */}
        <div className="lg:col-span-5 bg-white border border-[#E5E2DB] rounded-3xl p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-serif font-bold text-[#4A4F41]">
              Identified Hotspots ({analysis.detectedZones.length})
            </h3>
            <span className="text-xs text-[#8A857C]">Sorted by priority</span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
            {analysis.detectedZones.map((zone, idx) => {
              const isSelected = selectedZoneId === zone.id;
              return (
                <div
                  key={zone.id || idx}
                  onClick={() => setSelectedZoneId(isSelected ? null : zone.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#7D8471]/10 border-[#7D8471] shadow-xs ring-1 ring-[#7D8471]/40'
                      : 'bg-[#F7F5F2] border-[#E5E2DB] hover:bg-[#EAE7E0]/60 hover:border-[#D1CEC7]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#EAE7E0] text-[#4A4F41] font-bold text-xs flex items-center justify-center border border-[#D1CEC7]">
                        {idx + 1}
                      </span>
                      <h4 className="text-xs font-semibold text-[#4A4F41]">{zone.name}</h4>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        zone.severity === 'Critical'
                          ? 'bg-[#A65246]/15 text-[#8B3A2B] border border-[#A65246]/30'
                          : zone.severity === 'Moderate'
                          ? 'bg-[#C27848]/15 text-[#9C5A2F] border border-[#C27848]/30'
                          : 'bg-[#7D8471]/15 text-[#5B6150] border border-[#7D8471]/30'
                      }`}
                    >
                      {zone.severity}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#5A5F50] mt-1.5 leading-relaxed">
                    <strong className="text-[#7D8471] font-semibold">Quick Fix:</strong> {zone.quickFix}
                  </p>

                  <p className="text-[11px] text-[#7A756D] mt-1 leading-relaxed">
                    <strong className="text-[#4A4F41] font-semibold">Permanent System:</strong> {zone.solution}
                  </p>

                  {zone.itemsIdentified && zone.itemsIdentified.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {zone.itemsIdentified.map((item, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-full bg-white border border-[#E5E2DB] text-[#5A5F50] text-[10px] font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Deep Organization Tabs Navigation */}
      <div className="bg-white border border-[#E5E2DB] rounded-3xl overflow-hidden shadow-sm">
        <div className="flex border-b border-[#E5E2DB] bg-[#F7F5F2] overflow-x-auto p-1.5 gap-1.5">
          <button
            onClick={() => setActiveTab('plan')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'plan'
                ? 'bg-white text-[#4A4F41] shadow-2xs border border-[#E5E2DB]'
                : 'text-[#7A756D] hover:text-[#4A4F41] hover:bg-white/50'
            }`}
          >
            <Layers className="w-4 h-4 text-[#7D8471]" />
            Step-by-Step Plan ({completedSteps}/{totalSteps})
          </button>

          <button
            onClick={() => setActiveTab('triage')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'triage'
                ? 'bg-white text-[#4A4F41] shadow-2xs border border-[#E5E2DB]'
                : 'text-[#7A756D] hover:text-[#4A4F41] hover:bg-white/50'
            }`}
          >
            <HeartHandshake className="w-4 h-4 text-[#7D8471]" />
            Item Triage Matrix ({totalTriageCount} items)
          </button>

          <button
            onClick={() => setActiveTab('storage')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'storage'
                ? 'bg-white text-[#4A4F41] shadow-2xs border border-[#E5E2DB]'
                : 'text-[#7A756D] hover:text-[#4A4F41] hover:bg-white/50'
            }`}
          >
            <Package className="w-4 h-4 text-[#7D8471]" />
            Smart Containers & Storage ({analysis.storageRecommendations.length})
          </button>

          <button
            onClick={() => setActiveTab('flow')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'flow'
                ? 'bg-white text-[#4A4F41] shadow-2xs border border-[#E5E2DB]'
                : 'text-[#7A756D] hover:text-[#4A4F41] hover:bg-white/50'
            }`}
          >
            <Compass className="w-4 h-4 text-[#7D8471]" />
            Aesthetics & Daily Habits
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'export'
                ? 'bg-white text-[#4A4F41] shadow-2xs border border-[#E5E2DB]'
                : 'text-[#7A756D] hover:text-[#4A4F41] hover:bg-white/50'
            }`}
          >
            <Printer className="w-4 h-4 text-[#7D8471]" />
            Export & Summary
          </button>
        </div>

        {/* Tab 1: Step-by-Step Action Roadmap */}
        {activeTab === 'plan' && (
          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
              <div>
                <h3 className="text-base font-serif font-bold text-[#4A4F41]">
                  Phased Decluttering Roadmap
                </h3>
                <p className="text-xs text-[#7A756D]">
                  Follow these steps in sequential order to prevent overwhelm and maintain momentum.
                </p>
              </div>
              <button
                onClick={onOpenDecisionHelper}
                className="px-4 py-2 rounded-full bg-[#EAE7E0] hover:bg-[#D1CEC7] text-[#4A4F41] text-xs font-medium border border-[#D1CEC7] flex items-center gap-1.5 transition self-start sm:self-auto"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#7D8471]" /> Need help deciding on an item?
              </button>
            </div>

            <div className="space-y-3">
              {analysis.stepByStepPlan.map((step, idx) => {
                const isExpanded = expandedStepIds.has(step.id);
                return (
                  <div
                    key={step.id || idx}
                    className={`rounded-2xl border transition-all p-4 ${
                      step.completed
                        ? 'bg-[#F7F5F2] border-[#D1CEC7] text-[#7A756D] opacity-80'
                        : 'bg-[#FDFCFB] border-[#E5E2DB] hover:border-[#D1CEC7]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleToggleStep(step.id)}
                          className="mt-0.5 text-[#A39E93] hover:text-[#7D8471] transition cursor-pointer"
                        >
                          {step.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-[#7D8471]" />
                          ) : (
                            <Circle className="w-5 h-5 text-[#D1CEC7] hover:text-[#7D8471]" />
                          )}
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-[#7D8471]">
                              Step {idx + 1}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#EAE7E0] text-[10px] text-[#4A4F41] border border-[#D1CEC7] font-medium">
                              {step.phase || 'Action Phase'}
                            </span>
                            <span className="text-[10px] text-[#8A857C] flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#7D8471]" /> {step.estimatedMinutes} mins
                            </span>
                          </div>
                          <h4
                            className={`text-sm font-semibold mt-1.5 ${
                              step.completed ? 'line-through text-[#A39E93]' : 'text-[#4A4F41]'
                            }`}
                          >
                            {step.title}
                          </h4>
                          <p className="text-xs text-[#5A5F50] mt-1 leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => toggleExpandStep(step.id)}
                        className="p-1.5 rounded-full text-[#8A857C] hover:bg-[#EAE7E0] transition"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    {isExpanded && step.tip && (
                      <div className="mt-3 pt-3 border-t border-[#E5E2DB] bg-[#7D8471]/10 rounded-xl p-3.5 text-xs text-[#4A4F41] flex items-start gap-2.5">
                        <Sparkles className="w-4 h-4 shrink-0 text-[#7D8471] mt-0.5" />
                        <div>
                          <strong className="font-semibold text-[#4A4F41]">Organizer Pro-Tip: </strong>
                          {step.tip}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Item Triage Matrix */}
        {activeTab === 'triage' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-serif font-bold text-[#4A4F41]">
                  Item Triage Matrix
                </h3>
                <p className="text-xs text-[#7A756D]">
                  Clear, decisive categorization rules for objects identified in your space.
                </p>
              </div>
              <button
                onClick={onOpenDecisionHelper}
                className="px-4 py-2 rounded-full bg-[#7D8471]/15 text-[#4A4F41] hover:bg-[#7D8471]/25 text-xs font-semibold border border-[#7D8471]/30 transition self-start sm:self-auto"
              >
                Open Keep / Toss Decision Guide
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Keep Card */}
              <div className="p-5 rounded-2xl bg-[#F7F5F2] border border-[#7D8471]/30">
                <div className="flex items-center gap-2 mb-3.5 text-[#5B6150] font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-[#7D8471]" /> Keep & Protect ({analysis.triageMatrix.keep.length})
                </div>
                <div className="space-y-2.5">
                  {analysis.triageMatrix.keep.map((k, i) => (
                    <div key={i} className="p-3 rounded-xl bg-white border border-[#E5E2DB] text-xs shadow-2xs">
                      <div className="font-semibold text-[#4A4F41]">{k.item}</div>
                      <div className="text-[11px] text-[#5A5F50] mt-1">
                        <strong className="text-[#7D8471] font-semibold">Home Location:</strong> {k.destination}
                      </div>
                      {k.tip && <div className="text-[11px] text-[#8A857C] mt-0.5 italic">{k.tip}</div>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Donate Card */}
              <div className="p-5 rounded-2xl bg-[#F7F5F2] border border-[#647A88]/30">
                <div className="flex items-center gap-2 mb-3.5 text-[#647A88] font-bold text-xs uppercase tracking-wider">
                  <HeartHandshake className="w-4 h-4 text-[#647A88]" /> Donate / Gift ({analysis.triageMatrix.donate.length})
                </div>
                <div className="space-y-2.5">
                  {analysis.triageMatrix.donate.map((d, i) => (
                    <div key={i} className="p-3 rounded-xl bg-white border border-[#E5E2DB] text-xs shadow-2xs">
                      <div className="font-semibold text-[#4A4F41]">{d.item}</div>
                      <div className="text-[11px] text-[#5A5F50] mt-1">
                        <strong className="text-[#647A88] font-semibold">Donation Rule:</strong> {d.conditionRule}
                      </div>
                      <div className="text-[11px] text-[#8A857C] mt-0.5">
                        Suggested Place: {d.suggestedCharity}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discard / Recycle Card */}
              <div className="p-5 rounded-2xl bg-[#F7F5F2] border border-[#A65246]/30">
                <div className="flex items-center gap-2 mb-3.5 text-[#A65246] font-bold text-xs uppercase tracking-wider">
                  <Trash2 className="w-4 h-4 text-[#A65246]" /> Discard / Recycle ({analysis.triageMatrix.discard.length})
                </div>
                <div className="space-y-2.5">
                  {analysis.triageMatrix.discard.map((d, i) => (
                    <div key={i} className="p-3 rounded-xl bg-white border border-[#E5E2DB] text-xs shadow-2xs">
                      <div className="font-semibold text-[#4A4F41]">{d.item}</div>
                      <div className="text-[11px] text-[#5A5F50] mt-1">
                        <strong className="text-[#A65246] font-semibold">Disposal:</strong> {d.disposalMethod}
                      </div>
                      <div className="text-[11px] text-[#8A857C] mt-0.5">Reason: {d.reason}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Relocate Card */}
              <div className="p-5 rounded-2xl bg-[#F7F5F2] border border-[#C27848]/30">
                <div className="flex items-center gap-2 mb-3.5 text-[#C27848] font-bold text-xs uppercase tracking-wider">
                  <ArrowRightLeft className="w-4 h-4 text-[#C27848]" /> Relocate to Other Rooms ({analysis.triageMatrix.relocate.length})
                </div>
                <div className="space-y-2.5">
                  {analysis.triageMatrix.relocate.map((r, i) => (
                    <div key={i} className="p-3 rounded-xl bg-white border border-[#E5E2DB] text-xs shadow-2xs">
                      <div className="font-semibold text-[#4A4F41]">{r.item}</div>
                      <div className="text-[11px] text-[#5A5F50] mt-1">
                        <strong className="text-[#C27848] font-semibold">Target Space:</strong> {r.targetRoom}
                      </div>
                      <div className="text-[11px] text-[#8A857C] mt-0.5">Reason: {r.reason}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Smart Storage Recommendations */}
        {activeTab === 'storage' && (
          <div className="p-6 space-y-4">
            <div>
              <h3 className="text-base font-serif font-bold text-[#4A4F41]">
                Smart Container & Storage Solutions
              </h3>
              <p className="text-xs text-[#7A756D]">
                Tailored natural containers, vertical organizers, and zero-waste DIY alternatives for this space.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analysis.storageRecommendations.map((st, i) => (
                <div
                  key={st.id || i}
                  className="p-5 rounded-2xl bg-[#FDFCFB] border border-[#E5E2DB] hover:border-[#7D8471] transition flex flex-col justify-between shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
                          st.priority === 'High'
                            ? 'bg-[#A65246]/15 text-[#8B3A2B] border border-[#A65246]/30'
                            : st.priority === 'Medium'
                            ? 'bg-[#C27848]/15 text-[#9C5A2F] border border-[#C27848]/30'
                            : 'bg-[#EAE7E0] text-[#5A5F50]'
                        }`}
                      >
                        {st.priority} Priority
                      </span>
                      <span className="text-xs font-semibold text-[#7D8471]">{st.estimatedCost}</span>
                    </div>

                    <h4 className="text-sm font-semibold text-[#4A4F41] mt-1">{st.productType}</h4>
                    <p className="text-xs text-[#7A756D] mt-1.5 leading-relaxed">{st.purpose}</p>

                    <div className="mt-3 pt-3 border-t border-[#E5E2DB] text-[11px] text-[#5A5F50]">
                      <strong className="text-[#4A4F41]">Placement:</strong> {st.placement}
                    </div>
                  </div>

                  <div className="mt-3.5 p-3 rounded-xl bg-[#F7F5F2] border border-[#E5E2DB] text-[11px] text-[#5A5F50]">
                    <strong className="text-[#7D8471]">DIY / Upcycle Alternative:</strong> {st.diyAlternative}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Aesthetics & Daily Habits */}
        {activeTab === 'flow' && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-base font-serif font-bold text-[#4A4F41]">
                Spatial Flow, Natural Harmony & Daily Routines
              </h3>
              <p className="text-xs text-[#7A756D]">
                Keep the room permanently serene with simple micro-habits and natural visual balance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-[#FDFCFB] border border-[#E5E2DB]">
                <h4 className="text-xs font-bold text-[#7D8471] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#7D8471]" /> Aesthetic Harmony & Principles
                </h4>
                <ul className="space-y-3 text-xs text-[#5A5F50]">
                  {analysis.aestheticAndHabitTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7D8471] mt-1.5 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 rounded-2xl bg-[#FDFCFB] border border-[#E5E2DB]">
                <h4 className="text-xs font-bold text-[#5B6150] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#7D8471]" /> The 3-Minute Mindful "Closing Shift"
                </h4>
                <div className="space-y-2.5 text-xs text-[#5A5F50] leading-relaxed">
                  <p>
                    <strong className="text-[#4A4F41]">1. Clear the Primary Surface:</strong> Return stray cups, papers, and pens to their designated homes.
                  </p>
                  <p>
                    <strong className="text-[#4A4F41]">2. The One-Touch Rule:</strong> If an action takes under 60 seconds (hanging a jacket, sorting mail), do it immediately rather than parking it on a flat plane.
                  </p>
                  <p>
                    <strong className="text-[#4A4F41]">3. Visual Breathing Space:</strong> Preserve at least 50% open negative space on desks and countertops to welcome tranquility tomorrow morning.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Export / Print / Copy */}
        {activeTab === 'export' && (
          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-serif font-bold text-[#4A4F41]">
                  Print-Ready Organization Manifesto
                </h3>
                <p className="text-xs text-[#7A756D]">
                  Copy this comprehensive plan to your notes app or print it as a checklist.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyManifesto}
                  className="px-4 py-2 rounded-full bg-white hover:bg-[#EAE7E0] text-[#4A4F41] text-xs font-medium border border-[#D1CEC7] transition flex items-center gap-1.5 shadow-2xs"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#7D8471]" /> : <Copy className="w-3.5 h-3.5 text-[#7D8471]" />}
                  {copied ? 'Copied to Clipboard!' : 'Copy Plan'}
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white text-xs font-medium transition flex items-center gap-1.5 shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Checklist
                </button>
              </div>
            </div>

            <pre className="p-5 rounded-2xl bg-[#F7F5F2] border border-[#E5E2DB] text-[#434343] text-xs font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-96">
{`=== ROOM DECLUTTER PLAN: ${analysis.roomName} ===
Room Type: ${analysis.roomType}
Clutter Score: ${analysis.clutterScore}/100 (${analysis.clutterRating})
Estimated Time: ${analysis.estimatedMinutesToOrganize} mins

--- SUMMARY ---
${analysis.summary}

--- ACTION PLAN ---
${analysis.stepByStepPlan.map((s, idx) => `${idx + 1}. [${s.completed ? 'X' : ' '}] ${s.title} (${s.estimatedMinutes}m)\n   ${s.description}\n   Tip: ${s.tip}`).join('\n\n')}

--- TRIAGE MATRIX ---
KEEP:
${analysis.triageMatrix.keep.map((k) => `• ${k.item} -> ${k.destination} (${k.tip})`).join('\n')}

DONATE:
${analysis.triageMatrix.donate.map((d) => `• ${d.item} -> ${d.suggestedCharity} (Rule: ${d.conditionRule})`).join('\n')}

DISCARD:
${analysis.triageMatrix.discard.map((d) => `• ${d.item} -> ${d.disposalMethod} (${d.reason})`).join('\n')}

RELOCATE:
${analysis.triageMatrix.relocate.map((r) => `• ${r.item} -> Move to ${r.targetRoom} (${r.reason})`).join('\n')}`}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
