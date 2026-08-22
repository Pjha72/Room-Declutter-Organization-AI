export type RoomType =
  | 'living_room'
  | 'bedroom'
  | 'closet'
  | 'home_office'
  | 'kitchen'
  | 'bathroom'
  | 'garage_storage'
  | 'kids_room'
  | 'entryway'
  | 'other';

export type FocusGoal =
  | 'quick_reset' // 15-30 min quick fix
  | 'deep_declutter' // Thorough purge & organization
  | 'minimalist_zen' // Maximum clarity, minimum items
  | 'smart_storage' // Maximizing tight spaces & containers
  | 'aesthetic_makeover'; // Visual harmony & styling

export type OrganizingStyle =
  | 'gentle_mindful' // Marie Kondo style, gratitude & joy
  | 'practical_methodical' // Systems, labels, category sorting
  | 'ruthless_minimalist' // Extreme reduction, keep only essentials
  | 'family_friendly'; // Sustainable routines for busy households

export interface ClutterZone {
  id: string;
  name: string;
  severity: 'Critical' | 'Moderate' | 'Minor';
  box2d?: [number, number, number, number]; // [ymin, xmin, ymax, xmax] 0-1000 scale
  itemsIdentified: string[];
  quickFix: string;
  solution: string;
}

export interface PlanStep {
  id: string;
  phase: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  category: 'Clear' | 'Sort' | 'Purge' | 'Contain' | 'Style';
  tip: string;
  completed?: boolean;
}

export interface TriageItem {
  id: string;
  item: string;
  action: 'keep' | 'donate' | 'discard' | 'relocate';
  destinationOrRule: string;
  notes: string;
  completed?: boolean;
}

export interface StorageRecommendation {
  id: string;
  productType: string;
  purpose: string;
  estimatedCost: string;
  priority: 'High' | 'Medium' | 'Low';
  diyAlternative: string;
  placement: string;
}

export interface RoomAnalysisResult {
  id: string;
  createdAt: string;
  roomName: string;
  roomType: RoomType;
  imageUrl: string;
  clutterScore: number; // 0-100 (100 = pristine)
  clutterRating: 'Minimal' | 'Moderate' | 'High' | 'Extreme';
  summary: string;
  flowScore: number;
  estimatedMinutesToOrganize: number;
  detectedZones: ClutterZone[];
  stepByStepPlan: PlanStep[];
  triageMatrix: {
    keep: Array<{ item: string; destination: string; tip: string }>;
    donate: Array<{ item: string; conditionRule: string; suggestedCharity: string }>;
    discard: Array<{ item: string; disposalMethod: string; reason: string }>;
    relocate: Array<{ item: string; targetRoom: string; reason: string }>;
  };
  storageRecommendations: StorageRecommendation[];
  aestheticAndHabitTips: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  suggestedPrompts?: string[];
}

export type CoachPersona =
  | 'marie_kondo'
  | 'ruthless_minimalist'
  | 'practical_organizer'
  | 'aesthetic_interior';
