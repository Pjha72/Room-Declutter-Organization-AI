import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Sparkles,
  User,
  Bot,
  RefreshCw,
  HelpCircle,
  Clock,
  Compass,
  CheckCircle,
  Copy,
  Check,
} from 'lucide-react';
import { ChatMessage, CoachPersona, RoomAnalysisResult } from '../types';

interface CoachChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  roomContext: RoomAnalysisResult | null;
}

const COACH_PERSONAS: { id: CoachPersona; name: string; title: string; avatar: string; description: string }[] = [
  {
    id: 'marie_kondo',
    name: 'Marie Kondo Method',
    title: 'Mindful & Joyful Coach',
    avatar: '🌸',
    description: 'Spark joy, express gratitude to items, organize by category rather than room.',
  },
  {
    id: 'ruthless_minimalist',
    name: 'The Minimalist',
    title: 'No-Nonsense Purge Coach',
    avatar: '⚡',
    description: '20/20 rule, extreme clarity, challenging sentimental and "just-in-case" clutter.',
  },
  {
    id: 'practical_organizer',
    name: '5S Organizer',
    title: 'Systems & Container Specialist',
    avatar: '📐',
    description: 'Zoning, containment, ergonomic placement, label systems, and sustainable habits.',
  },
  {
    id: 'aesthetic_interior',
    name: 'Aesthetic Stylist',
    title: 'Spatial Harmony & Flow',
    avatar: '🌿',
    description: 'Feng Shui, ambient lighting, color palettes, and cozy balanced spaces.',
  },
];

const SUGGESTED_QUESTIONS = [
  'How do I organize and hide messy cables behind this desk?',
  'Give me a focused 15-minute speed declutter challenge for right now.',
  'How do I decide whether to donate or keep sentimental clothes/books?',
  'What are the best budget storage bins or hacks for this space?',
  'How do I prevent clutter from piling back up in this room?',
];

export const CoachChatDrawer: React.FC<CoachChatDrawerProps> = ({
  isOpen,
  onClose,
  roomContext,
}) => {
  const [persona, setPersona] = useState<CoachPersona>('marie_kondo');
  const [chatModel, setChatModel] = useState<string>('gemini-3.5-flash');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize greeting on open or persona change
  useEffect(() => {
    if (messages.length === 0) {
      const activePersona = COACH_PERSONAS.find((p) => p.id === persona);
      const greeting = roomContext
        ? `Hello! I'm your ${activePersona?.title}. I've reviewed your photo of "${roomContext.roomName}" (Clutter Score: ${roomContext.clutterScore}/100, ${roomContext.detectedZones.length} detected zones). How can I support your organizing journey today?`
        : `Hello! I'm your ${activePersona?.title}. What room or clutter dilemma can I help you tackle today?`;

      setMessages([
        {
          id: 'welcome-msg',
          role: 'assistant',
          content: greeting,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [persona, roomContext]);

  // Auto-scroll to bottom on message updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage.trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputMessage('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          roomContext: roomContext
            ? {
                roomName: roomContext.roomName,
                roomType: roomContext.roomType,
                clutterScore: roomContext.clutterScore,
                clutterRating: roomContext.clutterRating,
                detectedZones: roomContext.detectedZones.map((z) => ({
                  name: z.name,
                  severity: z.severity,
                  items: z.itemsIdentified,
                })),
                triageKeep: roomContext.triageMatrix.keep,
                triageDonate: roomContext.triageMatrix.donate,
                triageDiscard: roomContext.triageMatrix.discard,
                triageRelocate: roomContext.triageMatrix.relocate,
              }
            : null,
          persona,
          model: chatModel,
        }),
      });

      if (!response.ok) {
        throw new Error('Chat API returned an error');
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.content || 'I am ready to help you organize.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error('Failed to send message:', err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: 'I had trouble connecting to the Gemini AI service. Please verify your GEMINI_API_KEY.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyMessage = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-lg bg-[#F7F5F2] border-l border-[#E5E2DB] h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-4.5 bg-white border-b border-[#E5E2DB] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#7D8471] flex items-center justify-center text-white shadow-2xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-serif font-bold text-[#4A4F41] flex items-center gap-2">
                Mindful Organizing Coach
              </h3>
              <span className="text-[11px] text-[#8A857C]">Multimodal Gemini AI Assistant</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#8A857C] hover:text-[#4A4F41] hover:bg-[#EAE7E0] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Persona & Model Controls */}
        <div className="p-3 bg-white/70 border-b border-[#E5E2DB] space-y-2.5 shrink-0 backdrop-blur-xs">
          {/* Persona selector pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {COACH_PERSONAS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPersona(p.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                  persona === p.id
                    ? 'bg-[#7D8471] text-white border border-[#7D8471] shadow-2xs'
                    : 'bg-white text-[#5A5F50] border border-[#E5E2DB] hover:bg-[#EAE7E0]'
                }`}
                title={p.description}
              >
                <span>{p.avatar}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>

          {/* Model toggle bar */}
          <div className="flex items-center justify-between text-[11px] text-[#7A756D] px-1">
            <span className="font-medium text-[#8A857C]">Model:</span>
            <div className="flex items-center gap-1">
              {[
                { id: 'gemini-3.5-flash', label: '3.5 Flash' },
                { id: 'gemini-3.1-pro-preview', label: '3.1 Pro' },
                { id: 'gemini-3.1-flash-lite', label: '3.1 Lite' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setChatModel(m.id)}
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium transition ${
                    chatModel === m.id
                      ? 'bg-[#7D8471]/15 text-[#4A4F41] font-bold border border-[#7D8471]/30'
                      : 'text-[#8A857C] hover:text-[#4A4F41]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Attached Room Context Tag (if active) */}
        {roomContext && (
          <div className="px-4 py-2.5 bg-[#7D8471]/10 border-b border-[#7D8471]/20 flex items-center justify-between text-xs text-[#4A4F41] shrink-0">
            <span className="truncate font-medium">
              📍 Linked Space: <strong className="text-[#4A4F41]">{roomContext.roomName}</strong> ({roomContext.clutterRating} Clutter)
            </span>
            <span className="text-[10px] text-[#7D8471] font-bold uppercase tracking-wider shrink-0">Context Active</span>
          </div>
        )}

        {/* Messages Scrollable Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id || index}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-[#EAE7E0] border border-[#D1CEC7] flex items-center justify-center text-[#4A4F41] text-sm shrink-0">
                    {COACH_PERSONAS.find((p) => p.id === persona)?.avatar || <Bot className="w-4 h-4" />}
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs relative group ${
                    isUser
                      ? 'bg-[#7D8471] text-white font-medium rounded-tr-xs'
                      : 'bg-white text-[#434343] border border-[#E5E2DB] rounded-tl-xs'
                  }`}
                >
                  {/* Message body */}
                  <div className="whitespace-pre-wrap">{msg.content}</div>

                  <div
                    className={`mt-1.5 text-[10px] flex items-center justify-between ${
                      isUser ? 'text-white/80' : 'text-[#8A857C]'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {!isUser && (
                      <button
                        onClick={() => handleCopyMessage(msg.content, index)}
                        className="opacity-0 group-hover:opacity-100 transition p-1 hover:text-[#4A4F41]"
                        title="Copy message"
                      >
                        {copiedIndex === index ? (
                          <Check className="w-3 h-3 text-[#7D8471]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-full bg-[#7D8471] text-white flex items-center justify-center text-xs shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isSending && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-[#EAE7E0] border border-[#D1CEC7] flex items-center justify-center text-[#7D8471] text-sm shrink-0">
                <Sparkles className="w-4 h-4 animate-spin text-[#7D8471]" />
              </div>
              <div className="bg-white border border-[#E5E2DB] rounded-2xl rounded-tl-xs p-3.5 text-xs text-[#7A756D] flex items-center gap-2 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-[#7D8471] animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-[#7D8471] animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 rounded-full bg-[#7D8471] animate-bounce [animation-delay:0.4s]" />
                <span className="text-[#5A5F50] text-xs">Coach is preparing thoughtful advice...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompt Chips */}
        <div className="p-3 bg-[#EAE7E0]/60 border-t border-[#E5E2DB] shrink-0">
          <div className="text-[10px] text-[#7A756D] mb-1.5 flex items-center gap-1 font-semibold uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-[#7D8471]" /> Suggested Inquiries:
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SUGGESTED_QUESTIONS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(prompt)}
                disabled={isSending}
                className="px-3 py-1.5 rounded-full bg-white hover:bg-[#EAE7E0] border border-[#D1CEC7] text-[11px] text-[#4A4F41] font-medium whitespace-nowrap transition cursor-pointer disabled:opacity-50 shadow-2xs"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <div className="p-3.5 bg-white border-t border-[#E5E2DB] shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask your coach anything about organizing this space..."
              disabled={isSending}
              className="flex-1 bg-[#FDFCFB] border border-[#D1CEC7] rounded-full px-4 py-2.5 text-xs text-[#434343] placeholder-[#A39E93] focus:outline-none focus:border-[#7D8471]"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isSending}
              className="p-2.5 rounded-full bg-[#7D8471] hover:bg-[#6A705F] text-white font-bold transition disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
