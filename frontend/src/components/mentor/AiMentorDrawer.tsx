import React, { useState, useEffect, useRef } from 'react';
import {
  ChatMessage,
  sendMentorMessage,
} from '../../services/groqMentorService';
import {
  BDS_CURRICULUM_SUBJECTS,
  BDS_TOPIC_GUIDES,
} from '../../data/bdsKnowledgeBase';

interface AiMentorDrawerProps {
  currentSubjectId?: number;
  initialTopicQuery?: string;
  onClose?: () => void;
}

function playToothSound(type: 'click' | 'hover', muted = false) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    if (type === 'click') {
      // Gentle, cheerful dental pop/chime: two harmonic soft sine blips
      const freqs = [523.25, 783.99]; // C5 -> G5
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.05);
        gain.gain.setValueAtTime(0.07, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.16);
      });
    } else if (type === 'hover') {
      // Very soft, tiny gentle bubble pop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  } catch {
    // AudioContext blocked or unsupported
  }
}

const DEFAULT_CHIPS = [
  { label: 'Odontogenesis Stages', prompt: 'Explain the Bud, Cap, and Bell stages of odontogenesis with dental papilla and follicle derivations.' },
  { label: 'Tooth Numbering', prompt: 'Explain the FDI Two-Digit system and Universal Numbering system with examples for permanent and primary teeth.' },
  { label: 'Enamel & Dentin', prompt: 'What are the histological differences between Enamel, Dentin, and Dental Pulp?' },
  { label: 'Anesthesia Safety', prompt: 'What are the clinical rules for local anesthesia aspiration and Lidocaine max safe dose in dentistry?' },
  { label: 'Quick Viva Quiz', prompt: 'Give me a 3-question clinical BDS viva examination quiz with immediate rationales.' },
];

export const AiMentorDrawer: React.FC<AiMentorDrawerProps> = ({
  currentSubjectId,
  initialTopicQuery,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        id: 'welcome',
        role: 'assistant',
        content: `👋 Hello! I am **Dr. Smile**, your OpenSmile Clinical Dental AI Mentor.\n\nI am trained on your **8 BDS Topic Guidelines** (Odontogenesis, Tooth Morphology, Deciduous Teeth, Numbering Systems, Histology, Jaws, Salivary Glands, and TMJ), the **complete BDS 6-stage curriculum**, and the **OpenSmile 3D simulation protocols**.\n\nHow can I guide your dental clinical studies today?`,
        timestamp: Date.now(),
      },
    ];
  });

  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | undefined>(currentSubjectId);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Preload tooth mascot images to prevent any frame flash
  useEffect(() => {
    const img1 = new Image();
    img1.src = '/tooth-mascot.png';
    const img2 = new Image();
    img2.src = '/tooth-mascot-blink.png';
  }, []);

  // Natural, subtle blinking loop (every 3.2s - 5.5s, with occasional double-blink)
  useEffect(() => {
    let timeoutId: any;

    const scheduleNextBlink = () => {
      const delay = 3200 + Math.random() * 2200;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        const isDoubleBlink = Math.random() < 0.25;

        setTimeout(() => {
          setIsBlinking(false);
          if (isDoubleBlink) {
            setTimeout(() => {
              setIsBlinking(true);
              setTimeout(() => {
                setIsBlinking(false);
                scheduleNextBlink();
              }, 110);
            }, 90);
          } else {
            scheduleNextBlink();
          }
        }, 130);
      }, delay);
    };

    scheduleNextBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Handle Escape key to close or exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          setIsOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFullscreen]);

  // Sync currentSubjectId from parent when it changes
  useEffect(() => {
    if (currentSubjectId) {
      setSelectedSubjectId(currentSubjectId);
    }
  }, [currentSubjectId]);

  // Handle initial topic query if triggered from unit modal
  useEffect(() => {
    if (initialTopicQuery) {
      setIsOpen(true);
      handleSend(initialTopicQuery);
    }
  }, [initialTopicQuery]);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isStreaming, isFullscreen]);

  const activeSubject = BDS_CURRICULUM_SUBJECTS.find((s) => s.id === selectedSubjectId);

  const handleSend = async (textToSend?: string) => {
    const content = (textToSend || input).trim();
    if (!content || isStreaming) return;

    const userMsgId = 'u-' + Date.now();
    const assistantMsgId = 'a-' + Date.now();

    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsStreaming(true);

    // Placeholder assistant message for streaming
    setMessages((prev) => [
      ...prev,
      {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      },
    ]);

    try {
      await sendMentorMessage({
        messages: newMessages,
        currentSubjectId: selectedSubjectId,
        onStreamChunk: (chunkText) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId ? { ...msg, content: chunkText } : msg
            )
          );
        },
      });
    } catch (err: any) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId
            ? {
                ...msg,
                content: `⚠️ **Clinical Mentor Alert**: ${err.message || 'Unable to connect to AI mentor server.'}`,
              }
            : msg
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome-' + Date.now(),
        role: 'assistant',
        content: `🧼 Chat cleared. I am ready for your next BDS curriculum inquiry or clinical case discussion!`,
        timestamp: Date.now(),
      },
    ]);
  };

  return (
    <>
      {/* Floating Animated Tooth Mascot on Bottom Right */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              playToothSound('click', isMuted);
              setIsOpen(true);
            }}
            onMouseEnter={() => playToothSound('hover', isMuted)}
            className="group relative cursor-pointer select-none outline-none focus:outline-none transition-transform duration-300 hover:scale-108 active:scale-95"
            title="Dr. Smile — AI BDS Mentor (Click to chat)"
            aria-label="Open AI Dental Mentor Dr. Smile"
          >
            {/* Soft, gentle floating tooth container */}
            <div className="relative w-18 h-18 sm:w-20 sm:h-20 animate-float-subtle drop-shadow-[0_8px_20px_rgba(37,99,235,0.25)]">
              {/* Tooth mascot (seamlessly switches between open & blinking eyes) */}
              <img
                src={isBlinking ? '/tooth-mascot-blink.png' : '/tooth-mascot.png'}
                alt="Dr. Smile Tooth Mascot"
                className="w-full h-full object-contain pointer-events-none select-none transition-opacity duration-75"
                draggable={false}
              />

              {/* Online pulsing indicator badge */}
              <span className="absolute bottom-1 right-1 flex h-3.5 w-3.5 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600 border-2 border-white dark:border-neutral-900 shadow-xs"></span>
              </span>
            </div>

            {/* Non-distracting, sleek speech bubble tooltip on hover */}
            <div className="absolute bottom-full right-0 mb-2.5 whitespace-nowrap px-3 py-1.5 rounded-2xl bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border border-blue-200/80 dark:border-blue-800/80 shadow-xl text-neutral-800 dark:text-neutral-100 text-xs font-semibold flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none translate-y-1 group-hover:translate-y-0">
              <span className="text-blue-600 dark:text-blue-400 font-bold">Dr. Smile</span>
              <span className="text-neutral-400">•</span>
              <span className="font-normal text-[11px] text-neutral-600 dark:text-neutral-300">Ask BDS Mentor</span>
              <div className="absolute -bottom-1 right-7 w-2.5 h-2.5 bg-white dark:bg-neutral-900 border-b border-r border-blue-200/80 dark:border-blue-800/80 rotate-45" />
            </div>
          </button>
        </div>
      )}

      {/* Expanded AI Mentor Window (Corner Drawer or Fullscreen) */}
      {isOpen && (
        <div
          className={
            isFullscreen
              ? 'fixed inset-0 z-50 p-2 sm:p-4 md:p-6 bg-black/60 backdrop-blur-md flex items-center justify-center animate-in fade-in duration-200'
              : 'fixed bottom-6 right-6 z-50 w-[420px] max-w-[calc(100vw-2rem)] h-[620px] max-h-[calc(100vh-6rem)] animate-in fade-in slide-in-from-bottom-5 duration-300'
          }
        >
          <div
            className={`w-full h-full bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden ${
              isFullscreen ? 'max-w-7xl' : ''
            }`}
          >
            {/* Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-10 h-10 rounded-2xl bg-white/10 border border-blue-300/40 p-0.5 flex items-center justify-center shadow-inner overflow-hidden">
                    <img
                      src={isBlinking ? '/tooth-mascot-blink.png' : '/tooth-mascot.png'}
                      alt="Dr. Smile"
                      className="w-full h-full object-contain select-none"
                    />
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-blue-400 border-2 border-blue-900 rounded-full" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm leading-tight text-white">Dr. Smile</h3>
                    <span className="text-[9px] bg-blue-500/30 text-blue-200 border border-blue-400/30 px-1.5 py-0.5 rounded font-mono font-bold">
                      GROQ 120B
                    </span>
                  </div>
                  <p className="text-[10px] text-blue-200/90 font-medium">
                    BDS Clinical Mentor & Anatomy Specialist
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {/* Sound Mute/Unmute Toggle */}
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors"
                  title={isMuted ? 'Unmute tooth sounds' : 'Mute tooth sounds'}
                >
                  {isMuted ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    </svg>
                  )}
                </button>

                {/* Clear chat button */}
                <button
                  type="button"
                  onClick={handleClearChat}
                  className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors"
                  title="Clear chat"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>

                {/* Fullscreen / Restore Toggle Button */}
                <button
                  type="button"
                  onClick={() => setIsFullscreen((prev) => !prev)}
                  className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors"
                  title={isFullscreen ? 'Restore corner view' : 'Maximize to full screen'}
                >
                  {isFullscreen ? (
                    /* Compress / Restore Icon */
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M4 14h6m0 0v6m0-6L3 21m17-7h-6m0 0v6m0-6l7 7M14 4h6m-6 0v6m6-6l-7 7M10 4H4m6 0v6m-6-6l7 7"
                      />
                    </svg>
                  ) : (
                    /* Expand / Maximize Icon */
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                      />
                    </svg>
                  )}
                </button>

                {/* Close Drawer Button */}
                <button
                  type="button"
                  onClick={() => {
                    setIsFullscreen(false);
                    setIsOpen(false);
                  }}
                  className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors"
                  title="Close Mentor"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Context Selector Bar */}
            <div className="px-3.5 py-2 bg-neutral-100/80 dark:bg-neutral-900/80 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs gap-2 shrink-0">
              <span className="text-neutral-500 dark:text-neutral-400 font-medium whitespace-nowrap flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />
                Syllabus Scope:
              </span>
              <select
                value={selectedSubjectId ?? ''}
                onChange={(e) =>
                  setSelectedSubjectId(e.target.value ? Number(e.target.value) : undefined)
                }
                className="bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700 rounded-lg px-2 py-1 text-xs truncate max-w-[260px] focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">All 6 Stages & 13 Subjects</option>
                {BDS_CURRICULUM_SUBJECTS.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    Stage {sub.stageNum}: {sub.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Body: In fullscreen, shows a 2-column layout (Guide Sidebar + Chat Area) */}
            <div className="flex-1 flex overflow-hidden min-h-0">
              {/* Fullscreen Syllabus Reference Sidebar (hidden in compact drawer) */}
              {isFullscreen && (
                <div className="hidden md:flex flex-col w-80 shrink-0 border-r border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70 p-4 overflow-y-auto">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                      BDS Study Guides ({BDS_TOPIC_GUIDES.length})
                    </h4>
                    <span className="text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded font-semibold">
                      Year 1 Oral Biology
                    </span>
                  </div>

                  <div className="space-y-2">
                    {BDS_TOPIC_GUIDES.map((guide) => (
                      <div
                        key={guide.id}
                        className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-blue-400 dark:hover:border-blue-600 transition-all shadow-xs"
                      >
                        <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 mb-1">
                          {guide.topicNumber}. {guide.title}
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed mb-2">
                          {guide.content.slice(0, 110)}...
                        </p>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleSend(
                                `Dr. Smile, please give me a comprehensive clinical overview of "${guide.title}". Include normal anatomy, key histological structures, and common exam questions.`
                              )
                            }
                            className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-[10px] font-semibold transition-colors"
                          >
                            Review Topic
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleSend(
                                `Quiz me on "${guide.title}"! Give me 3 high-yield BDS exam viva questions with detailed answers.`
                              )
                            }
                            className="px-2 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px] font-semibold transition-colors"
                          >
                            Viva Quiz
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Conversation Area */}
              <div className="flex-1 flex flex-col min-w-0 bg-neutral-50/50 dark:bg-neutral-950/50 overflow-hidden">
                {/* Message List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} group`}
                      >
                        <div
                          className={`${
                            isFullscreen ? 'max-w-[75%]' : 'max-w-[88%]'
                          } rounded-2xl px-4 py-3 leading-relaxed shadow-sm ${
                            isUser
                              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-xs'
                              : 'bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100 border border-neutral-200/80 dark:border-neutral-700/80 rounded-bl-xs'
                          }`}
                        >
                          {/* Render message */}
                          <div className="whitespace-pre-wrap space-y-2">
                            {msg.content ? (
                              formatMessageContent(msg.content)
                            ) : (
                              <div className="flex items-center gap-1.5 py-1 text-blue-600 dark:text-blue-400 font-medium text-xs">
                                <span className="animate-pulse">Thinking</span>
                                <span className="inline-flex gap-1">
                                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions under assistant message */}
                        {!isUser && msg.content && (
                          <div className="flex items-center gap-2 mt-1 px-1 text-[11px] text-neutral-400">
                            <span>Dr. Smile</span>
                            <span>•</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="hover:text-blue-600 transition-colors flex items-center gap-1"
                            >
                              {copiedId === msg.id ? (
                                <span className="text-blue-500 font-medium">Copied!</span>
                              ) : (
                                <span>Copy</span>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Prompt Chips (above input) */}
                <div className="px-3 py-2 bg-white dark:bg-neutral-900 border-t border-neutral-100 dark:border-neutral-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                  {DEFAULT_CHIPS.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(chip.prompt)}
                      disabled={isStreaming}
                      className="shrink-0 text-[11px] px-2.5 py-1 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-full transition-all disabled:opacity-50"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* Input Area */}
                <div className="p-3 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 shrink-0">
                  <div className="relative flex items-center">
                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={
                        activeSubject
                          ? `Ask about ${activeSubject.title.split(',')[0]}...`
                          : 'Ask anything about BDS subjects, tooth anatomy, or sims...'
                      }
                      rows={isFullscreen ? 3 : 2}
                      disabled={isStreaming}
                      className="w-full resize-none rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 px-3 py-2 text-xs text-neutral-900 dark:text-neutral-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-60 pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => handleSend()}
                      disabled={!input.trim() || isStreaming}
                      className="absolute right-2 bottom-2.5 p-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg shadow hover:opacity-90 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      title="Send message (Enter)"
                    >
                      {isStreaming ? (
                        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-1.5 px-1 text-[10px] text-neutral-400">
                    <span>Press <b>Enter</b> to send, <b>Shift+Enter</b> for new line</span>
                    <span className="text-blue-600 dark:text-blue-400 font-mono">BDS Trained Grounding</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Simple helper to render bold text, bullet points, headers, and clinical pearls
function formatMessageContent(content: string) {
  const lines = content.split('\n');
  return lines.map((line, idx) => {
    // Headers
    if (line.startsWith('### ')) {
      return (
        <h4 key={idx} className="font-bold text-sm text-blue-800 dark:text-blue-300 mt-2 mb-1">
          {line.replace('### ', '')}
        </h4>
      );
    }
    if (line.startsWith('## ')) {
      return (
        <h3 key={idx} className="font-bold text-base text-blue-900 dark:text-blue-200 mt-2.5 mb-1.5">
          {line.replace('## ', '')}
        </h3>
      );
    }
    // In Plain Words Card Callout
    if (line.includes('📌') && (line.toLowerCase().includes('plain words') || line.toLowerCase().includes('summary'))) {
      return (
        <div
          key={idx}
          className="my-2 p-2.5 rounded-xl bg-blue-50/90 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/80 text-blue-900 dark:text-blue-100 text-xs font-medium"
        >
          {parseInlineFormatting(line)}
        </div>
      );
    }
    // Clinical / Viva Tip Callout
    if (
      line.includes('💡') ||
      line.includes('Clinical Pearl') ||
      line.includes('Viva Recall') ||
      line.includes('Viva Tip')
    ) {
      return (
        <div
          key={idx}
          className="my-2 p-2.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/80 text-amber-900 dark:text-amber-100 text-xs font-medium"
        >
          {parseInlineFormatting(line)}
        </div>
      );
    }
    // Core Details Section Heading
    if (line.includes('🔍') && line.toLowerCase().includes('core details')) {
      return (
        <div
          key={idx}
          className="font-bold text-xs text-neutral-800 dark:text-neutral-200 mt-2 mb-0.5"
        >
          {parseInlineFormatting(line)}
        </div>
      );
    }
    // Bullet point
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      return (
        <div key={idx} className="flex items-start gap-2 ml-1 text-xs my-0.5">
          <span className="text-blue-500 font-bold mt-0.5">•</span>
          <span>{parseInlineFormatting(line.replace(/^[\s-*]+/, ''))}</span>
        </div>
      );
    }
    // Numbered list
    const numMatch = line.match(/^\s*(\d+)\.\s+(.*)/);
    if (numMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 ml-1 text-xs my-0.5">
          <span className="text-blue-600 font-bold shrink-0">{numMatch[1]}.</span>
          <span>{parseInlineFormatting(numMatch[2])}</span>
        </div>
      );
    }

    return (
      <p key={idx} className="text-xs leading-relaxed my-1">
        {parseInlineFormatting(line)}
      </p>
    );
  });
}

function parseInlineFormatting(text: string) {
  // Parse **bold** and `code`
  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-neutral-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="bg-neutral-100 dark:bg-neutral-700 text-blue-600 dark:text-blue-300 px-1 py-0.5 rounded text-[11px] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
