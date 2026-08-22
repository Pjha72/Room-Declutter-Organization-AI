import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, HeartHandshake, Trash2, ArrowRight, RotateCcw } from 'lucide-react';

interface DecisionHelperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DecisionHelperModal: React.FC<DecisionHelperModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [itemName, setItemName] = useState('');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [decisionResult, setDecisionResult] = useState<{
    action: 'KEEP' | 'DONATE' | 'DISCARD' | 'DIGITIZE';
    title: string;
    explanation: string;
    badgeColor: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleReset = () => {
    setCurrentStep(0);
    setDecisionResult(null);
    setItemName('');
  };

  const handleAnswer = (answer: boolean) => {
    if (currentStep === 1) {
      // Q1: Have you used or loved this item in the last 6 to 12 months?
      if (answer) {
        // Yes -> Proceed to condition check
        setCurrentStep(2);
      } else {
        // No -> Check sentimental value
        setCurrentStep(3);
      }
    } else if (currentStep === 2) {
      // Q2: Does it spark joy or serve an active, indispensable function in your daily routine?
      if (answer) {
        setDecisionResult({
          action: 'KEEP',
          title: 'Definite Keep!',
          explanation: `Keep "${itemName || 'this item'}". Assign it a clear, dedicated home in your room so it never becomes visual clutter.`,
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        });
      } else {
        // Check 20/20 rule
        setCurrentStep(4);
      }
    } else if (currentStep === 3) {
      // Q3: Is it purely sentimental or irreplaceable?
      if (answer) {
        // Sentimental
        setCurrentStep(5);
      } else {
        // Not sentimental and not used in 12 months -> Check 20/20 rule
        setCurrentStep(4);
      }
    } else if (currentStep === 4) {
      // Q4: Could you replace it in under 20 minutes for under $20 if you genuinely ever needed it again? (The 20/20 Rule)
      if (answer) {
        setDecisionResult({
          action: 'DONATE',
          title: 'Donate or Let Go with Gratitude',
          explanation: `"${itemName || 'This item'}" is holding space as 'just-in-case' clutter. Letting it go frees up your mental energy and home peace.`,
          badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        });
      } else {
        setDecisionResult({
          action: 'DONATE',
          title: 'Gift or Sell to Someone Who Will Use It',
          explanation: `Give "${itemName || 'this item'}" a new life where it is actively appreciated rather than forgotten in storage.`,
          badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        });
      }
    } else if (currentStep === 5) {
      // Q5: Would a high-resolution photo or digital scan preserve the memory just as well?
      if (answer) {
        setDecisionResult({
          action: 'DIGITIZE',
          title: 'Digitize & Release Physical Bulk',
          explanation: `Snap a crisp photo of "${itemName || 'this keepsake'}" for a digital memory album, thank it for the memories, and let the physical object go.`,
          badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        });
      } else {
        setDecisionResult({
          action: 'KEEP',
          title: 'Cherish & Display with Honor',
          explanation: `If "${itemName || 'this item'}" deeply touches your heart, do not hide it in a dusty box. Place it on a clean shelf where you can see it daily!`,
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        });
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#F7F5F2] border border-[#E5E2DB] rounded-3xl shadow-2xl p-6 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-[#8A857C] hover:text-[#4A4F41] hover:bg-[#EAE7E0] transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-[#7D8471] flex items-center justify-center text-white shadow-2xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-serif font-bold text-[#4A4F41]">Keep or Let Go Decision Guide</h3>
            <p className="text-xs text-[#7A756D]">Overcome decluttering indecision in simple mindful steps</p>
          </div>
        </div>

        {/* Step 0: Enter Item Name */}
        {currentStep === 0 && !decisionResult && (
          <div className="space-y-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-[#5A5F50] mb-2">
                What item are you struggling to decide on?
              </label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g. Vintage jacket, stack of old notebooks, extra blender"
                className="w-full bg-[#FDFCFB] border border-[#D1CEC7] rounded-xl px-4 py-2.5 text-xs text-[#434343] placeholder-[#A39E93] focus:outline-none focus:border-[#7D8471]"
              />
            </div>

            <button
              onClick={() => setCurrentStep(1)}
              disabled={!itemName.trim()}
              className="w-full py-2.5 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white text-xs font-bold transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <span>Begin Decision Flow</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 1: Recent Use */}
        {currentStep === 1 && !decisionResult && (
          <div className="space-y-4 pt-1 text-center">
            <span className="text-[11px] text-[#7D8471] font-bold uppercase tracking-wider">Question 1 of 3</span>
            <h4 className="text-sm font-serif font-bold text-[#4A4F41]">
              Have you actively used or loved <span className="text-[#7D8471]">"{itemName}"</span> in the last 6 to 12 months?
            </h4>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleAnswer(true)}
                className="py-3 px-4 rounded-2xl bg-[#7D8471] hover:bg-[#6A705F] text-white text-xs font-semibold transition shadow-2xs"
              >
                Yes, recently used
              </button>
              <button
                onClick={() => handleAnswer(false)}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-[#EAE7E0] text-[#5A5F50] border border-[#D1CEC7] text-xs font-semibold transition"
              >
                No, hasn't been touched
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Spark Joy */}
        {currentStep === 2 && !decisionResult && (
          <div className="space-y-4 pt-1 text-center">
            <span className="text-[11px] text-[#7D8471] font-bold uppercase tracking-wider">Question 2 of 3</span>
            <h4 className="text-sm font-serif font-bold text-[#4A4F41]">
              Does <span className="text-[#7D8471]">"{itemName}"</span> spark genuine joy, or does it feel like heavy visual noise?
            </h4>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleAnswer(true)}
                className="py-3 px-4 rounded-2xl bg-[#7D8471] hover:bg-[#6A705F] text-white text-xs font-semibold transition shadow-2xs"
              >
                Sparks Genuine Joy
              </button>
              <button
                onClick={() => handleAnswer(false)}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-[#EAE7E0] text-[#5A5F50] border border-[#D1CEC7] text-xs font-semibold transition"
              >
                Just Sitting There
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Sentimental */}
        {currentStep === 3 && !decisionResult && (
          <div className="space-y-4 pt-1 text-center">
            <span className="text-[11px] text-[#7D8471] font-bold uppercase tracking-wider">Question 2 of 3</span>
            <h4 className="text-sm font-serif font-bold text-[#4A4F41]">
              Is <span className="text-[#7D8471]">"{itemName}"</span> purely sentimental or attached to deep memories?
            </h4>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleAnswer(true)}
                className="py-3 px-4 rounded-2xl bg-[#8A7968] hover:bg-[#786858] text-white text-xs font-semibold transition shadow-2xs"
              >
                Yes, Sentimental Keepsake
              </button>
              <button
                onClick={() => handleAnswer(false)}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-[#EAE7E0] text-[#5A5F50] border border-[#D1CEC7] text-xs font-semibold transition"
              >
                No, Just "Just-in-Case"
              </button>
            </div>
          </div>
        )}

        {/* Step 4: 20/20 Rule */}
        {currentStep === 4 && !decisionResult && (
          <div className="space-y-4 pt-1 text-center">
            <span className="text-[11px] text-[#7D8471] font-bold uppercase tracking-wider">The 20/20 Test</span>
            <h4 className="text-sm font-serif font-bold text-[#4A4F41]">
              Could you replace <span className="text-[#7D8471]">"{itemName}"</span> in under 20 minutes for under $20 if ever needed?
            </h4>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleAnswer(true)}
                className="py-3 px-4 rounded-2xl bg-[#687C87] hover:bg-[#576A75] text-white text-xs font-semibold transition shadow-2xs"
              >
                Yes, Easily Replaceable
              </button>
              <button
                onClick={() => handleAnswer(false)}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-[#EAE7E0] text-[#5A5F50] border border-[#D1CEC7] text-xs font-semibold transition"
              >
                Hard / Expensive to Replace
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Digitize */}
        {currentStep === 5 && !decisionResult && (
          <div className="space-y-4 pt-1 text-center">
            <span className="text-[11px] text-[#7D8471] font-bold uppercase tracking-wider">Memory Test</span>
            <h4 className="text-sm font-serif font-bold text-[#4A4F41]">
              Would taking a great high-res photo of <span className="text-[#7D8471]">"{itemName}"</span> preserve the memory without the physical clutter?
            </h4>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleAnswer(true)}
                className="py-3 px-4 rounded-2xl bg-[#8A7968] hover:bg-[#786858] text-white text-xs font-semibold transition shadow-2xs"
              >
                Yes, Photo is Enough
              </button>
              <button
                onClick={() => handleAnswer(false)}
                className="py-3 px-4 rounded-2xl bg-[#7D8471] hover:bg-[#6A705F] text-white text-xs font-semibold transition shadow-2xs"
              >
                No, Must Keep Physical
              </button>
            </div>
          </div>
        )}

        {/* Decision Result View */}
        {decisionResult && (
          <div className="space-y-4 pt-1 text-center">
            <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#7D8471]/15 text-[#4A4F41] border border-[#7D8471]/30">
              {decisionResult.action}
            </div>

            <h4 className="text-lg font-serif font-bold text-[#4A4F41]">{decisionResult.title}</h4>
            <p className="text-xs text-[#5A5F50] leading-relaxed bg-white p-4 rounded-2xl border border-[#E5E2DB] shadow-2xs">
              {decisionResult.explanation}
            </p>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={handleReset}
                className="flex-1 py-2.5 rounded-full bg-white hover:bg-[#EAE7E0] text-[#5A5F50] text-xs font-medium border border-[#D1CEC7] flex items-center justify-center gap-1.5 transition shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Test Another Item
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white text-xs font-bold transition shadow-xs"
              >
                Got It, Thanks!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
