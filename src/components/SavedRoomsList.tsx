import React from 'react';
import { X, Trash2, Calendar, CheckCircle2, ArrowUpRight, Sparkles, FolderOpen } from 'lucide-react';
import { RoomAnalysisResult } from '../types';

interface SavedRoomsListProps {
  isOpen: boolean;
  onClose: () => void;
  savedRooms: RoomAnalysisResult[];
  onSelectRoom: (room: RoomAnalysisResult) => void;
  onDeleteRoom: (roomId: string) => void;
}

export const SavedRoomsList: React.FC<SavedRoomsListProps> = ({
  isOpen,
  onClose,
  savedRooms,
  onSelectRoom,
  onDeleteRoom,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#F7F5F2] border border-[#E5E2DB] rounded-3xl shadow-2xl p-6 relative max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E5E2DB] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#7D8471] flex items-center justify-center text-white shadow-2xs">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-[#4A4F41]">Saved Room Analyses</h3>
              <p className="text-xs text-[#7A756D]">Track and review all organized spaces across your home</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#8A857C] hover:text-[#4A4F41] hover:bg-[#EAE7E0] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Room Cards List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {savedRooms.length === 0 ? (
            <div className="py-12 text-center text-[#8A857C] text-xs">
              No saved rooms yet. Upload and analyze a room photo to save its plan!
            </div>
          ) : (
            savedRooms.map((room) => {
              const completedCount = room.stepByStepPlan.filter((s) => s.completed).length;
              const totalCount = room.stepByStepPlan.length;
              const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

              return (
                <div
                  key={room.id}
                  className="p-4 rounded-2xl bg-white border border-[#E5E2DB] hover:border-[#7D8471]/50 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group shadow-2xs"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-16 rounded-xl bg-[#EAE7E0] overflow-hidden shrink-0 border border-[#D1CEC7]">
                      <img
                        src={room.imageUrl}
                        alt={room.roomName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-serif font-bold text-[#4A4F41] truncate group-hover:text-[#7D8471] transition-colors">
                          {room.roomName}
                        </h4>
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#EAE7E0] text-[#5A5F50] border border-[#D1CEC7] font-medium">
                          {room.roomType.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-[#7A756D]">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-[#7D8471]" />
                          {new Date(room.createdAt).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span>Score: <strong className="text-[#4A4F41]">{room.clutterScore}/100</strong></span>
                        <span>•</span>
                        <span className="text-[#5B6150] font-semibold">{percent}% completed</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => {
                        onSelectRoom(room);
                        onClose();
                      }}
                      className="px-3.5 py-2 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white text-xs font-semibold transition flex items-center gap-1.5 shadow-2xs"
                    >
                      <span>Open Plan</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteRoom(room.id)}
                      className="p-2 rounded-full text-[#8A857C] hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Delete saved space"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-3.5 border-t border-[#E5E2DB] flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#EAE7E0] hover:bg-[#DCD8CF] text-[#4A4F41] text-xs font-semibold transition border border-[#D1CEC7]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
