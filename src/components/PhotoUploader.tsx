import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Camera,
  Sparkles,
  SlidersHorizontal,
  Home,
  Check,
  RefreshCw,
  Image as ImageIcon,
  AlertCircle,
  HelpCircle,
  Wand2,
} from 'lucide-react';
import { RoomType, FocusGoal, OrganizingStyle } from '../types';
import { SAMPLE_ROOMS, SampleRoom } from '../data/sampleRooms';

interface PhotoUploaderProps {
  onAnalyze: (payload: {
    image: string;
    roomType: RoomType;
    focusGoal: FocusGoal;
    organizingStyle: OrganizingStyle;
    customNotes: string;
    model: string;
  }) => Promise<void>;
  isLoading: boolean;
  selectedModel: string;
}

const ROOM_TYPES: { id: RoomType; label: string; icon: string }[] = [
  { id: 'living_room', label: 'Living Room', icon: '🛋️' },
  { id: 'home_office', label: 'Home Office / Desk', icon: '💻' },
  { id: 'bedroom', label: 'Bedroom', icon: '🛏️' },
  { id: 'closet', label: 'Closet & Wardrobe', icon: '👗' },
  { id: 'kitchen', label: 'Kitchen & Pantry', icon: '🍳' },
  { id: 'bathroom', label: 'Bathroom / Vanity', icon: '🚿' },
  { id: 'garage_storage', label: 'Garage & Storage', icon: '📦' },
  { id: 'kids_room', label: 'Kids / Playroom', icon: '🧸' },
  { id: 'entryway', label: 'Entryway / Hall', icon: '🚪' },
  { id: 'other', label: 'Other Space', icon: '🏠' },
];

const FOCUS_GOALS: { id: FocusGoal; title: string; desc: string; icon: string }[] = [
  { id: 'deep_declutter', title: 'Deep Declutter & Purge', desc: 'Thorough evaluation, sorting, and elimination of excess items.', icon: '🧹' },
  { id: 'quick_reset', title: 'Quick 20-Min Reset', desc: 'High-impact quick wins to restore surface calm rapidly.', icon: '⚡' },
  { id: 'smart_storage', title: 'Smart Storage Solutions', desc: 'Maximize tight storage space with bins, racks, and vertical systems.', icon: '📦' },
  { id: 'minimalist_zen', title: 'Minimalist Zen Space', desc: 'Drastic reduction of visual clutter to achieve serene, clean surfaces.', icon: '✨' },
  { id: 'aesthetic_makeover', title: 'Aesthetic Styling & Flow', desc: 'Harmonious spatial arrangement, Feng Shui, and visual warmth.', icon: '🌿' },
];

const ORGANIZING_STYLES: { id: OrganizingStyle; title: string; subtitle: string }[] = [
  { id: 'practical_methodical', title: 'Practical & Systematic', subtitle: '5S methodology, zone categorization, functional containers' },
  { id: 'gentle_mindful', title: 'KonMari Mindful', subtitle: 'Spark joy, express gratitude to items, respectful sorting' },
  { id: 'ruthless_minimalist', title: 'Ruthless Minimalist', subtitle: '20/20 rule, extreme item reduction, zero unnecessary duplicates' },
  { id: 'family_friendly', title: 'Family & Everyday Routine', subtitle: 'Easy-to-maintain drop zones, accessible for kids and daily life' },
];

const PROGRESS_STAGES = [
  'Inspecting spatial geometry and clutter density...',
  'Detecting clutter hotspots & hazard zones with Gemini Vision...',
  'Classifying visible items into Keep, Donate, Discard & Relocate...',
  'Drafting phased step-by-step decluttering roadmap...',
  'Synthesizing smart container & ergonomic storage recommendations...',
];

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  onAnalyze,
  isLoading,
  selectedModel,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [roomType, setRoomType] = useState<RoomType>('home_office');
  const [focusGoal, setFocusGoal] = useState<FocusGoal>('deep_declutter');
  const [organizingStyle, setOrganizingStyle] = useState<OrganizingStyle>('practical_methodical');
  const [customNotes, setCustomNotes] = useState('');
  const [showPreferences, setShowPreferences] = useState(false);

  // Camera capture state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Progressive loading text
  const [loadingStageIndex, setLoadingStageIndex] = useState(0);

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoadingStageIndex(0);
      interval = setInterval(() => {
        setLoadingStageIndex((prev) => (prev < PROGRESS_STAGES.length - 1 ? prev + 1 : prev));
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        setSelectedImage(e.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSampleSelect = (sample: SampleRoom) => {
    setSelectedImage(sample.imageUrl);
    setRoomType(sample.roomType);
    setFocusGoal(sample.focusGoal);
    setOrganizingStyle(sample.organizingStyle);
    setCustomNotes(`Sample space: ${sample.description}`);
  };

  // Camera start / stop / capture
  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError('Camera access was denied or not supported in this environment.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 800;
    canvas.height = videoRef.current.videoHeight || 600;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setSelectedImage(dataUrl);
      stopCamera();
    }
  };

  const toggleCameraFacing = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    setTimeout(() => {
      startCamera();
    }, 100);
  };

  const handleStartAnalysis = async () => {
    if (!selectedImage) return;
    await onAnalyze({
      image: selectedImage,
      roomType,
      focusGoal,
      organizingStyle,
      customNotes,
      model: selectedModel,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Intro Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#7D8471]/10 border border-[#7D8471]/20 text-[#7D8471] text-xs font-semibold tracking-wide uppercase mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Multimodal Gemini AI Vision Analysis
        </div>
        <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#4A4F41]">
          Transform Your Room Into a Peaceful Haven
        </h2>
        <p className="mt-2 text-[#7A756D] text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          Upload a photo of your desk, closet, kitchen counter, or living room. Our visual AI detects clutter hotspots and creates a customized, organic organization roadmap.
        </p>
      </div>

      {/* Main Upload / Camera Area */}
      <div className="bg-white border border-[#E5E2DB] rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        {isLoading ? (
          /* Loading Visualizer State */
          <div className="py-16 px-4 flex flex-col items-center justify-center text-center">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-3xl bg-[#7D8471]/15 border-2 border-[#7D8471]/40 flex items-center justify-center animate-pulse">
                <Wand2 className="w-10 h-10 text-[#7D8471] animate-spin" style={{ animationDuration: '4s' }} />
              </div>
              <div className="absolute -inset-2 rounded-3xl bg-[#7D8471]/10 blur-md -z-10" />
            </div>
            <h3 className="text-xl font-serif font-semibold text-[#4A4F41] mb-2">Analyzing Room Harmony & Structure...</h3>
            <p className="text-[#7D8471] text-sm font-medium h-6 transition-all duration-300">
              {PROGRESS_STAGES[loadingStageIndex]}
            </p>
            <div className="w-64 bg-[#EAE7E0] rounded-full h-1.5 mt-6 overflow-hidden">
              <div
                className="bg-[#7D8471] h-1.5 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${((loadingStageIndex + 1) / PROGRESS_STAGES.length) * 100}%` }}
              />
            </div>
            <span className="text-[11px] text-[#A39E93] mt-3 font-medium">Powered by {selectedModel}</span>
          </div>
        ) : isCameraActive ? (
          /* Live Camera View */
          <div className="flex flex-col items-center">
            <div className="relative w-full max-w-lg aspect-4/3 bg-[#2F332A] rounded-2xl overflow-hidden border-4 border-white shadow-md">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <div className="absolute top-3 right-3 flex gap-2">
                <button
                  type="button"
                  onClick={toggleCameraFacing}
                  className="p-2 rounded-full bg-white/80 text-[#4A4F41] hover:bg-white transition shadow-sm"
                  title="Flip camera"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-5">
              <button
                type="button"
                onClick={capturePhoto}
                className="px-6 py-2.5 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white font-medium text-sm shadow-sm flex items-center gap-2"
              >
                <Camera className="w-4 h-4" /> Capture Room Photo
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="px-5 py-2.5 rounded-full bg-[#EAE7E0] hover:bg-[#D1CEC7] text-[#4A4F41] text-sm font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : selectedImage ? (
          /* Image Selected / Preview State */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Image Preview Box */}
              <div className="md:col-span-6 flex flex-col items-center justify-center bg-[#F7F5F2] rounded-2xl p-4 border border-[#E5E2DB] relative group">
                <img
                  src={selectedImage}
                  alt="Selected Room"
                  className="w-full max-h-80 object-contain rounded-xl shadow-xs"
                />
                <button
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-5 right-5 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-[#4A4F41] text-xs font-medium border border-[#D1CEC7] shadow-xs backdrop-blur-sm transition"
                >
                  Change Photo
                </button>
              </div>

              {/* Preferences & Configuration */}
              <div className="md:col-span-6 flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="text-[#4A4F41] font-semibold text-sm mb-2 flex items-center gap-2">
                    <Home className="w-4 h-4 text-[#7D8471]" /> Space Category
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {ROOM_TYPES.slice(0, 6).map((rt) => (
                      <button
                        key={rt.id}
                        type="button"
                        onClick={() => setRoomType(rt.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium text-left border transition-all flex items-center gap-1.5 ${
                          roomType === rt.id
                            ? 'bg-[#7D8471] border-[#7D8471] text-white shadow-xs'
                            : 'bg-[#F7F5F2] border-[#E5E2DB] text-[#5A5F50] hover:bg-[#EAE7E0]'
                        }`}
                      >
                        <span>{rt.icon}</span>
                        <span className="truncate">{rt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-[#4A4F41] font-semibold text-sm mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#7D8471]" /> Declutter Goal
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FOCUS_GOALS.slice(0, 4).map((goal) => (
                      <button
                        key={goal.id}
                        type="button"
                        onClick={() => setFocusGoal(goal.id)}
                        className={`p-2.5 rounded-xl text-left border transition-all ${
                          focusGoal === goal.id
                            ? 'bg-[#7D8471]/15 border-[#7D8471]/50 text-[#4A4F41]'
                            : 'bg-[#FDFCFB] border-[#E5E2DB] text-[#7A756D] hover:bg-[#EAE7E0]/50'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                          <span>{goal.icon}</span>
                          <span>{goal.title}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Additional Notes input */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-[#7A756D]">Specific constraints / notes (optional):</label>
                  </div>
                  <input
                    type="text"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="e.g. Need low-profile storage, keep budget under $30, organize cords"
                    className="w-full bg-[#FDFCFB] border border-[#D1CEC7] rounded-xl px-3.5 py-2.5 text-xs text-[#434343] placeholder-[#A39E93] focus:outline-none focus:border-[#7D8471] shadow-2xs"
                  />
                </div>

                {/* Submit Action */}
                <button
                  type="button"
                  onClick={handleStartAnalysis}
                  className="w-full py-3.5 px-5 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white font-medium text-sm shadow-md shadow-[#7D8471]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  Generate AI Declutter Plan
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Dropzone / Upload Triggers */
          <div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
                isDragOver
                  ? 'border-[#7D8471] bg-[#7D8471]/5'
                  : 'border-[#D1CEC7] hover:border-[#7D8471] bg-[#FDFCFB]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileSelect(e.target.files[0]);
                  }
                }}
              />
              <div className="w-16 h-16 rounded-2xl bg-[#7D8471]/10 border border-[#7D8471]/20 text-[#7D8471] flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif font-semibold text-[#4A4F41] mb-1">
                Drop your room photo here, or browse
              </h3>
              <p className="text-xs text-[#7A756D] max-w-sm mx-auto mb-5 leading-relaxed">
                Supports JPG, PNG, WEBP. Wide-angle daylight photos capture surfaces and corners best.
              </p>
              <div className="inline-flex items-center gap-3">
                <span className="px-5 py-2.5 rounded-full bg-[#EAE7E0] hover:bg-[#D1CEC7] text-[#4A4F41] text-xs font-medium border border-[#D1CEC7] transition-all">
                  Browse Files
                </span>
                <span className="text-xs text-[#A39E93]">or</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startCamera();
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#7D8471]/15 hover:bg-[#7D8471]/25 text-[#4A4F41] text-xs font-medium border border-[#7D8471]/30 transition-all flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5 text-[#7D8471]" /> Take Live Photo
                </button>
              </div>
            </div>

            {cameraError && (
              <div className="mt-3 p-3 rounded-2xl bg-[#F7EBE8] border border-[#EAC4BC] text-[#8B3A2B] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{cameraError}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sample Rooms Selector (for instant 1-click testing) */}
      {!isLoading && !selectedImage && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-serif font-semibold text-[#4A4F41] flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#7D8471]" />
                Or Try with a Sample Space
              </h3>
              <p className="text-xs text-[#7A756D]">Click any space to test the visual decluttering analysis instantly</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SAMPLE_ROOMS.map((sample) => (
              <div
                key={sample.id}
                onClick={() => handleSampleSelect(sample)}
                className="group bg-white border border-[#E5E2DB] hover:border-[#7D8471] rounded-2xl overflow-hidden p-3.5 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="aspect-4/3 w-full bg-[#EAE7E0] rounded-xl overflow-hidden mb-3 border border-[#E5E2DB] relative">
                  <img
                    src={sample.imageUrl}
                    alt={sample.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-[#4A4F41] text-[10px] font-semibold backdrop-blur-xs border border-[#D1CEC7]">
                    {sample.roomType.replace('_', ' ')}
                  </span>
                </div>
                <h4 className="font-serif font-bold text-xs text-[#4A4F41] group-hover:text-[#7D8471] transition-colors line-clamp-1">
                  {sample.name}
                </h4>
                <p className="text-[11px] text-[#7A756D] mt-1 line-clamp-2 leading-relaxed">
                  {sample.description}
                </p>
                <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#E5E2DB]">
                  <span className="text-[10px] text-[#7D8471] font-semibold uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Test Analysis
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
