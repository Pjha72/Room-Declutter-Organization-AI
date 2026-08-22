/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PhotoUploader } from './components/PhotoUploader';
import { RoomAnalysisViewer } from './components/RoomAnalysisViewer';
import { CoachChatDrawer } from './components/CoachChatDrawer';
import { DecisionHelperModal } from './components/DecisionHelperModal';
import { SavedRoomsList } from './components/SavedRoomsList';
import { RoomAnalysisResult, RoomType, FocusGoal, OrganizingStyle } from './types';
import { AlertCircle, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'clutterzen_saved_rooms_v1';

export default function App() {
  const [currentAnalysis, setCurrentAnalysis] = useState<RoomAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.1-pro-preview');

  // Modals / Drawers
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isDecisionHelperOpen, setIsDecisionHelperOpen] = useState(false);
  const [isSavedRoomsOpen, setIsSavedRoomsOpen] = useState(false);

  // Saved spaces
  const [savedRooms, setSavedRooms] = useState<RoomAnalysisResult[]>([]);

  // Load saved rooms from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setSavedRooms(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Failed to load saved rooms from storage:', e);
    }
  }, []);

  // Save rooms to localStorage
  const persistRooms = (rooms: RoomAnalysisResult[]) => {
    setSavedRooms(rooms);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms));
    } catch (e) {
      console.warn('Failed to save rooms to storage:', e);
    }
  };

  const handleAnalyzeRoom = async (payload: {
    image: string;
    roomType: RoomType;
    focusGoal: FocusGoal;
    organizingStyle: OrganizingStyle;
    customNotes: string;
    model: string;
  }) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/analyze-room', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({ error: 'Analysis failed' }));
        throw new Error(errData.error || 'Server error occurred during room analysis');
      }

      const result = await response.json();

      const newAnalysis: RoomAnalysisResult = {
        id: `room-${Date.now()}`,
        createdAt: new Date().toISOString(),
        roomName: result.roomName || 'Custom Room Space',
        roomType: payload.roomType,
        imageUrl: payload.image,
        clutterScore: typeof result.clutterScore === 'number' ? result.clutterScore : 50,
        clutterRating: result.clutterRating || 'Moderate',
        summary: result.summary || 'AI analysis complete.',
        flowScore: typeof result.flowScore === 'number' ? result.flowScore : 60,
        estimatedMinutesToOrganize: result.estimatedMinutesToOrganize || 30,
        detectedZones: result.detectedZones || [],
        stepByStepPlan: (result.stepByStepPlan || []).map((step: any, idx: number) => ({
          ...step,
          id: step.id || `step-${idx}`,
          completed: false,
        })),
        triageMatrix: result.triageMatrix || { keep: [], donate: [], discard: [], relocate: [] },
        storageRecommendations: result.storageRecommendations || [],
        aestheticAndHabitTips: result.aestheticAndHabitTips || [],
      };

      setCurrentAnalysis(newAnalysis);

      // Add to saved spaces
      const updatedRooms = [newAnalysis, ...savedRooms.filter((r) => r.id !== newAnalysis.id)];
      persistRooms(updatedRooms);
    } catch (err: any) {
      console.error('Room analysis error:', err);
      setErrorMessage(err.message || 'Failed to analyze room. Please check your Gemini API connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateAnalysis = (updated: RoomAnalysisResult) => {
    setCurrentAnalysis(updated);
    const updatedList = savedRooms.map((r) => (r.id === updated.id ? updated : r));
    persistRooms(updatedList);
  };

  const handleDeleteRoom = (roomId: string) => {
    const updated = savedRooms.filter((r) => r.id !== roomId);
    persistRooms(updated);
    if (currentAnalysis?.id === roomId) {
      setCurrentAnalysis(updated.length > 0 ? updated[0] : null);
    }
  };

  // Stats calculation
  const totalTasks = currentAnalysis?.stepByStepPlan.length || 0;
  const completedTasks = currentAnalysis?.stepByStepPlan.filter((s) => s.completed).length || 0;

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-[#434343] flex flex-col font-sans selection:bg-[#7D8471]/20 selection:text-[#4A4F41]">
      {/* Header */}
      <Header
        analyzedCount={savedRooms.length}
        completedTasksCount={completedTasks}
        totalTasksCount={totalTasks}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenDecisionHelper={() => setIsDecisionHelperOpen(true)}
        onNewScan={() => setCurrentAnalysis(null)}
        savedRoomsCount={savedRooms.length}
        onViewSavedRooms={() => setIsSavedRoomsOpen(true)}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {errorMessage && (
          <div className="max-w-5xl mx-auto px-4 pt-6">
            <div className="p-4 rounded-2xl bg-[#F7EBE8] border border-[#EAC4BC] text-[#8B3A2B] text-xs flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-[#8B3A2B]" />
                <span>{errorMessage}</span>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="px-3 py-1 rounded-full bg-[#EAC4BC]/60 hover:bg-[#EAC4BC] text-[#6B2A1E] text-xs font-medium"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {currentAnalysis ? (
          <RoomAnalysisViewer
            analysis={currentAnalysis}
            onUpdateAnalysis={handleUpdateAnalysis}
            onOpenChatWithContext={() => setIsChatOpen(true)}
            onOpenDecisionHelper={() => setIsDecisionHelperOpen(true)}
            onNewScan={() => setCurrentAnalysis(null)}
          />
        ) : (
          <PhotoUploader
            onAnalyze={handleAnalyzeRoom}
            isLoading={isLoading}
            selectedModel={selectedModel}
          />
        )}
      </main>

      {/* Floating Action Button for AI Chatbot */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 px-5 py-3 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white font-medium text-xs shadow-lg shadow-[#7D8471]/25 flex items-center gap-2.5 hover:scale-105 transition-all cursor-pointer border border-[#6A705F]/30"
        >
          <Sparkles className="w-4 h-4" />
          <span>Ask Organizing Coach</span>
        </button>
      )}

      {/* Coach Chat Drawer */}
      <CoachChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        roomContext={currentAnalysis}
      />

      {/* Keep vs Toss Decision Tree Modal */}
      <DecisionHelperModal
        isOpen={isDecisionHelperOpen}
        onClose={() => setIsDecisionHelperOpen(false)}
      />

      {/* Saved Rooms Manager Modal */}
      <SavedRoomsList
        isOpen={isSavedRoomsOpen}
        onClose={() => setIsSavedRoomsOpen(false)}
        savedRooms={savedRooms}
        onSelectRoom={(room) => setCurrentAnalysis(room)}
        onDeleteRoom={handleDeleteRoom}
      />

      {/* Footer */}
      <footer className="border-t border-[#E5E2DB] bg-transparent py-8 text-center text-xs text-[#8A857C]">
        <p className="font-serif italic text-sm text-[#5A5F50] mb-1">"A clean space is a clear mind."</p>
        <p className="text-[11px] text-[#A39E93]">ClutterFree AI • Mindful Room Organization & Sustainable Decluttering</p>
      </footer>
    </div>
  );
}
