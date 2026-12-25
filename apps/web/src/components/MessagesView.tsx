'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCheck,
  FileText,
  Paperclip,
  Phone,
  Search,
  Send,
  Video,
} from 'lucide-react';
import {
  MESSAGES,
  PATIENT_SUMMARY,
  type BodyRegionId,
  type MessageThread,
} from '@/data/mockHealthData';

interface ChatBubble {
  id: string;
  from: 'doctor' | 'me';
  text: string;
  time: string;
  attachment?: {
    title: string;
    meta: string;
    organId: BodyRegionId;
  };
}

const INITIAL_CONVERSATIONS: Record<string, ChatBubble[]> = {
  'msg-1': [
    {
      id: 'b-1',
      from: 'doctor',
      text: 'Hello Sabbir, I reviewed your 03.01 venous blood panel under Health ID SA-8842-1904.',
      time: '10:20 AM',
    },
    {
      id: 'b-2',
      from: 'doctor',
      text: 'Your hs-CRP is elevated at 15 mg/L (+25%). Let’s schedule a repeat hs-CRP & 12-lead ECG next week.',
      time: '10:24 AM',
      attachment: {
        title: '03.01 Cardiovascular Panel (CRP 15 mg/L)',
        meta: 'Square Heart Centre · Verified PDF',
        organId: 'heart',
      },
    },
  ],
  'msg-2': [
    {
      id: 'b-3',
      from: 'doctor',
      text: 'Your multi-system blood panel PDF is verified and securely archived under your Health ID.',
      time: 'Yesterday',
      attachment: {
        title: 'Hepatic & Metabolic Summary (ALT 48 U/L)',
        meta: 'Shasthyo Diagnostics · Lab Verified',
        organId: 'liver',
      },
    },
  ],
  'msg-3': [
    {
      id: 'b-4',
      from: 'doctor',
      text: 'Synovial MMP-3 sits at 64 ng/mL. Switch from road running to cycling or swimming for the next 10 days.',
      time: 'Mar 01',
      attachment: {
        title: 'Orthopedic Knee Evaluation (MMP-3)',
        meta: 'Greenview Clinic · Rehab Plan',
        organId: 'knee',
      },
    },
  ],
};

const QUICK_REPLIES = [
  'Confirm 10h fasting prep',
  'Book follow-up slot',
  'Share Health ID',
];

export interface MessagesViewProps {
  onInspectOrgan?: (organId: BodyRegionId) => void;
  onJumpToTestResult: () => void;
  mobileChatOpen?: boolean;
  onMobileChatOpenChange?: (open: boolean) => void;
}

export function MessagesView({
  onInspectOrgan,
  onJumpToTestResult,
  mobileChatOpen: controlledChatOpen,
  onMobileChatOpenChange,
}: MessagesViewProps) {
  const [selectedId, setSelectedId] = useState<string>(MESSAGES[0].id);
  const [internalChatOpen, setInternalChatOpen] = useState<boolean>(false);
  const mobileChatOpen = controlledChatOpen ?? internalChatOpen;
  const setMobileChatOpen = (open: boolean) => {
    setInternalChatOpen(open);
    onMobileChatOpenChange?.(open);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [replyText, setReplyText] = useState('');
  const [conversations, setConversations] =
    useState<Record<string, ChatBubble[]>>(INITIAL_CONVERSATIONS);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const threads: readonly MessageThread[] = MESSAGES.filter((m) => {
    if (
      searchQuery.trim() &&
      !`${m.sender} ${m.role} ${m.preview}`.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const selected = MESSAGES.find((m) => m.id === selectedId) ?? MESSAGES[0];
  const bubbles = conversations[selected.id] ?? [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [bubbles.length, selected.id, isTyping]);

  const sendMessage = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;

    const myMsg: ChatBubble = {
      id: `me-${Date.now()}`,
      from: 'me',
      text: clean,
      time: 'Just now',
    };

    setConversations((prev) => ({
      ...prev,
      [selected.id]: [...(prev[selected.id] ?? []), myMsg],
    }));
    setReplyText('');
    setIsTyping(true);

    const targetId = selected.id;
    const senderName = selected.sender;
    setTimeout(() => {
      setIsTyping(false);
      setConversations((prev) => ({
        ...prev,
        [targetId]: [
          ...(prev[targetId] ?? []),
          {
            id: `doc-${Date.now()}`,
            from: 'doctor',
            text: `Received — ${senderName} logged this note to Health ID ${PATIENT_SUMMARY.healthId}.`,
            time: 'Just now',
          },
        ],
      }));
    }, 850);
  };

  return (
    <div className="liquid-glass grid h-[calc(100dvh-88px)] min-h-[520px] grid-cols-1 overflow-hidden rounded-[28px] lg:h-[calc(100vh-108px)] lg:grid-cols-12">
      {/* LEFT: Messenger Thumbnail & Thread List */}
      <aside
        className={`flex-col border-white/75 bg-white/35 lg:col-span-4 lg:flex lg:border-r ${
          mobileChatOpen ? 'hidden lg:flex' : 'flex h-full'
        }`}
      >
        <div className="p-4 pb-2.5">
          <div className="flex items-center justify-between">
            <h1 className="text-[20px] font-bold tracking-tight text-[#141519]">Chats</h1>
            <span className="rounded-full bg-[#9D7BFF]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#7C3AED]">
              {MESSAGES.filter((m) => m.unread).length} new
            </span>
          </div>

          <div className="liquid-glass-chip mt-3 flex items-center gap-2 rounded-full px-3.5 py-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctors or labs…"
              className="w-full bg-transparent text-[12.5px] text-[#141519] outline-none placeholder:text-[#9CA3AF]"
            />
          </div>

          {/* Messenger Horizontal Active Thumbnails Strip (extra padding so ring & online dot never clip) */}
          <div className="mt-2.5 flex items-center gap-3.5 overflow-x-auto px-1.5 py-2">
            {MESSAGES.map((t) => {
              const active = t.id === selected.id;
              return (
                <button
                  key={`thumb-${t.id}`}
                  type="button"
                  onClick={() => {
                    setSelectedId(t.id);
                    setMobileChatOpen(true);
                  }}
                  className="flex shrink-0 flex-col items-center gap-1"
                >
                  <div className="relative">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-full text-[13px] font-semibold transition-transform hover:scale-105 ${
                        active
                          ? 'bg-gradient-to-br from-[#A78BFA] to-[#8B5CF6] text-white ring-2 ring-[#9D7BFF] ring-offset-2'
                          : 'bg-white text-[#141519] shadow-sm'
                      }`}
                    >
                      {t.initials}
                    </span>
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#10B981] ring-2 ring-white" />
                  </div>
                  <span className="max-w-[56px] truncate text-[10.5px] font-medium text-[#4B5563]">
                    {t.sender.replace('Dr. ', '').split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Thread Rows */}
        <div className="flex-1 space-y-1 overflow-y-auto px-2.5 pb-3">
          {threads.map((thread) => {
            const isSelected = thread.id === selected.id;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  setSelectedId(thread.id);
                  setMobileChatOpen(true);
                }}
                className={`flex w-full items-center gap-3 rounded-[20px] p-3 text-left transition-all duration-200 ${
                  isSelected
                    ? 'bg-[#141519] text-white shadow-float'
                    : 'hover:bg-white/70 text-[#141519]'
                }`}
              >
                <div className="relative shrink-0">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full text-[12.5px] font-semibold ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#A78BFA] to-[#8B5CF6] text-white'
                        : 'bg-white text-[#141519] shadow-xs'
                    }`}
                  >
                    {thread.initials}
                  </span>
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-white" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13.5px] font-semibold">{thread.sender}</p>
                    <span
                      className={`shrink-0 text-[10.5px] ${
                        isSelected ? 'text-white/60' : 'text-[#9CA3AF]'
                      }`}
                    >
                      {thread.timestamp}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p
                      className={`truncate text-[12px] ${
                        isSelected ? 'text-white/75' : 'text-[#6B7280]'
                      }`}
                    >
                      {thread.preview}
                    </p>
                    {thread.unread && (
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#9D7BFF]" />
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* RIGHT: Messenger Chatbox */}
      <section
        className={`flex-col justify-between bg-white/25 lg:col-span-8 lg:flex ${
          mobileChatOpen ? 'flex h-full' : 'hidden lg:flex'
        }`}
      >
        {/* Chat Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/70 bg-white/55 px-4 py-3 backdrop-blur-md sm:px-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileChatOpen(false)}
              aria-label="Back to chats"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#141519] shadow-xs lg:hidden"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="relative shrink-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#8B5CF6] text-[13px] font-semibold text-white shadow-violetGlow">
                {selected.initials}
              </div>
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-white" />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-[14.5px] font-semibold text-[#141519]">
                {selected.sender}
              </h2>
              <p className="truncate text-[11px] font-medium text-[#059669]">
                Active now · {selected.role}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-label="Voice call"
              className="liquid-glass-chip flex h-9 w-9 items-center justify-center rounded-full text-[#141519] transition-transform hover:scale-105 hover:bg-white"
            >
              <Phone className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Video consultation"
              className="liquid-glass-chip flex h-9 w-9 items-center justify-center rounded-full text-[#141519] transition-transform hover:scale-105 hover:bg-white"
            >
              <Video className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onJumpToTestResult}
              className="rounded-full bg-[#9D7BFF] px-3 py-1.5 text-[11px] font-semibold text-white shadow-violetGlow transition-transform hover:scale-105"
            >
              3D Labs
            </button>
          </div>
        </div>

        {/* Message Bubbles */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {bubbles.map((msg) => {
            const isMe = msg.from === 'me';
            return (
              <div
                key={msg.id}
                className={`animate-msg-in flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-[22px] px-4 py-2.5 text-[13px] leading-relaxed sm:max-w-[72%] ${
                    isMe
                      ? 'bg-[#141519] text-white shadow-float'
                      : 'bg-white/88 text-[#141519] shadow-card'
                  }`}
                >
                  <p>{msg.text}</p>

                  {msg.attachment && (
                    <button
                      type="button"
                      onClick={() =>
                        onInspectOrgan
                          ? onInspectOrgan(msg.attachment!.organId)
                          : onJumpToTestResult()
                      }
                      className="mt-2.5 flex w-full items-center justify-between gap-3 rounded-2xl bg-[#F3F4F8] p-2.5 text-left transition-transform hover:scale-[1.01]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#9D7BFF]/15 text-[#7C3AED]">
                          <FileText className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-[#141519]">
                            {msg.attachment.title}
                          </p>
                          <p className="truncate text-[10.5px] text-[#6B7280]">
                            {msg.attachment.meta}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                    </button>
                  )}
                </div>

                <span className="mt-1 flex items-center gap-1 px-1 text-[10px] text-[#9CA3AF]">
                  {msg.time}
                  {isMe && <CheckCheck className="h-3 w-3 text-[#9D7BFF]" />}
                </span>
              </div>
            );
          })}

          {isTyping && (
            <div className="animate-msg-in flex w-fit items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 shadow-xs">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#9D7BFF]" />
              <span
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#9D7BFF]"
                style={{ animationDelay: '150ms' }}
              />
              <span
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#9D7BFF]"
                style={{ animationDelay: '300ms' }}
              />
            </div>
          )}
        </div>

        {/* Bottom Composer */}
        <div className="border-t border-white/70 bg-white/50 p-3 backdrop-blur-md sm:px-4">
          <div className="mb-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => sendMessage(qr)}
                className="liquid-glass-chip shrink-0 rounded-full px-3 py-1 text-[11px] font-medium text-[#141519] transition-colors hover:bg-white"
              >
                {qr}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(replyText);
            }}
            className="flex items-center gap-2 rounded-full bg-white p-1.5 shadow-card"
          >
            <button
              type="button"
              aria-label="Attach lab report"
              onClick={onJumpToTestResult}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#6B7280] hover:bg-[#F3F4F8] hover:text-[#141519]"
            >
              <Paperclip className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Aa"
              className="flex-1 bg-transparent text-[13px] text-[#141519] outline-none placeholder:text-[#9CA3AF]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] text-white shadow-violetGlow transition-transform hover:scale-105"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
