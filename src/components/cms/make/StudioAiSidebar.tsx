import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, ArrowLeft, ChevronDown, ChevronRight, Plus, Mic, ArrowUp, 
  X, ThumbsUp, ThumbsDown, MoreHorizontal, Clock,
  CheckCircle2, AlertTriangle, RotateCcw, Brain, Settings,
  Globe, Laptop, ShieldCheck, Check, Volume2, FileText, Bot,
  Folder, Code, Terminal, Paperclip, Copy, Trash2, Edit3, CheckSquare, Square
} from 'lucide-react';
import { useMakeStore, ModelConfig, DEFAULT_MODELS, AttachmentItem, TodoItem } from '@/store/makeStore';
import { toast } from 'sonner';

interface StudioAiSidebarProps {
  onBack: () => void;
  targetSection: string;
  onSelectTargetSection: (section: string) => void;
  startGeneration: () => Promise<void>;
  handleRevert: (version: any) => void;
  handleAccept: () => void;
  handleDiscard: () => Promise<void>;
}

function cleanErrorMessage(msg?: string): string {
  if (!msg) return "An unexpected error occurred. Please try again.";
  if (msg.includes("503") || msg.includes("high demand") || msg.includes("UNAVAILABLE")) {
    return "AI model is currently experiencing high demand. Please try again in a moment or switch provider.";
  }
  try {
    const jsonMatch = msg.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.message) return parsed.message;
      if (parsed.error) return typeof parsed.error === 'string' ? parsed.error : (parsed.error.message || JSON.stringify(parsed.error));
    }
  } catch {}
  return msg.length > 160 ? `${msg.substring(0, 160)}...` : msg;
}

function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffMonth = Math.floor(diffDay / 30);
  
  if (diffMonth > 0) return `${diffMonth}mo`;
  if (diffDay > 0) return `${diffDay}d`;
  if (diffHour > 0) return `${diffHour}h`;
  if (diffMin > 0) return `${diffMin}m`;
  return 'now';
}

export function StudioAiSidebar({
  onBack,
  targetSection,
  onSelectTargetSection,
  startGeneration,
  handleRevert,
  handleAccept,
  handleDiscard
}: StudioAiSidebarProps) {
  const {
    promptText, setPromptText,
    generationState,
    pendingImage, setPendingImage,
    messages, setMessages, ghostDiff,
    versions, currentVersionId,
    modelConfigs, activeModelId, setActiveModelId,
    addModelConfig,
    promptExecutionMode, setPromptExecutionMode,
    modelConfigModalOpen, setModelConfigModalOpen,
    chatThreads, currentChatId, startNewChat, switchChat, deleteChat,
    threadsSidebarOpen, setThreadsSidebarOpen,
    draftAttachments, addDraftAttachment, removeDraftAttachment, clearDraftAttachments,
    toggleTodoItem, setMessageSentiment, toggleReasoningOpen,
    setActiveCanvasTab, setSelectedFileKey
  } = useMakeStore();

  const [docMenuOpen, setDocMenuOpen] = useState(false);
  const [threadMenuOpen, setThreadMenuOpen] = useState(false);
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [modeDropdownOpen, setModeDropdownOpen] = useState(false);
  const [versionDropdownOpen, setVersionDropdownOpen] = useState(false);
  const [moreActionsOpen, setMoreActionsOpen] = useState(false);
  const [activeMessageMenuId, setActiveMessageMenuId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [openReasoningIds, setOpenReasoningIds] = useState<Record<string, boolean>>({});

  // Snippet modal
  const [snippetModalOpen, setSnippetModalOpen] = useState(false);
  const [snippetTitle, setSnippetTitle] = useState("");
  const [snippetCode, setSnippetCode] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const codeFileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const isGenerating = generationState === "generating";

  // Timer for active generation
  useEffect(() => {
    let timer: any;
    if (isGenerating) {
      setElapsedSeconds(0);
      timer = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isGenerating]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, generationState, ghostDiff]);

  const activeModel = modelConfigs?.find(m => m.id === activeModelId) || DEFAULT_MODELS[0];
  const currentVer = versions.find(v => v.id === currentVersionId) || versions[versions.length - 1] || { id: 1, label: "Initial Baseline" };
  const currentThread = chatThreads?.find(t => t.id === currentChatId) || chatThreads?.[0] || { id: "1", title: "update with this everything form 1 - 23 one by one" };

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setPendingImage(event.target?.result as string);
      toast.success(`Attached screenshot: ${file.name}`);
    };
    reader.readAsDataURL(file);
  }

  function handleCodeFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase() || 'File';
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      addDraftAttachment({
        id: `att-${Date.now()}`,
        name: file.name,
        type: ext,
        content,
        size: `${(file.size / 1024).toFixed(1)} KB`
      });
      toast.success(`Attached file: ${file.name} (${ext})`);
    };
    reader.readAsText(file);
  }

  function handleAddSnippet() {
    if (!snippetCode.trim()) return;
    const name = snippetTitle.trim() || "snippet.tsx";
    addDraftAttachment({
      id: `snippet-${Date.now()}`,
      name,
      type: name.split('.').pop()?.toUpperCase() || "CODE",
      content: snippetCode,
      size: `${snippetCode.length} chars`
    });
    setSnippetCode("");
    setSnippetTitle("");
    setSnippetModalOpen(false);
    toast.success(`Added code snippet: ${name}`);
  }

  async function handleSend() {
    if ((!promptText.trim() && draftAttachments.length === 0 && !pendingImage) || isGenerating) return;

    // Attach current draft attachments to user message
    const attachmentsToSend = [...draftAttachments];
    clearDraftAttachments();

    // Call startGeneration
    startGeneration();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function toggleVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.info("Speech recognition not supported in this browser. Please use keyboard input.");
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      if (!isRecording) {
        setIsRecording(true);
        toast.info("Listening for prompt...");
        recognition.start();

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setPromptText(promptText ? `${promptText} ${transcript}` : transcript);
          setIsRecording(false);
          toast.success("Voice input captured!");
        };

        recognition.onerror = () => {
          setIsRecording(false);
        };
        recognition.onend = () => {
          setIsRecording(false);
        };
      } else {
        recognition.stop();
        setIsRecording(false);
      }
    } catch {
      setIsRecording(false);
    }
  }

  function handleOpenFileInFilesTab(fileName: string) {
    setSelectedFileKey(fileName);
    setActiveCanvasTab("files");
    toast.info(`Opened ${fileName} in Files editor`);
  }

  return (
    <div 
      className="h-full bg-[#18181B] border-r border-white/[0.08] flex select-none text-zinc-200 overflow-hidden relative z-30 font-sans transition-all duration-200"
      style={{ width: threadsSidebarOpen ? '610px' : '370px' }}
      data-testid="figmake-chats-panel"
    >
      {/* ─────────────────────────────────────────────────────────────────────────────
          1. COLLAPSIBLE CHAT THREADS SIDEBAR (240px)
          Exact match to Figma Make data-testid="chat-threads-sidebar"
      ───────────────────────────────────────────────────────────────────────────── */}
      {threadsSidebarOpen && (
        <aside 
          className="w-[240px] h-full bg-[#1A1A1D] border-r border-white/[0.08] flex flex-col shrink-0 overflow-hidden animate-in fade-in duration-150"
          data-testid="chat-threads-sidebar"
          style={{ width: '240px' }}
        >
          {/* Threads Sidebar Header */}
          <div className="h-11 border-b border-white/[0.08] px-3 flex items-center justify-between shrink-0 bg-[#1E1E1E]">
            <div className="flex items-center gap-2 min-w-0">
              {/* Collapse Chats Button (Figma Make [◫] Icon) */}
              <button
                onClick={() => setThreadsSidebarOpen(false)}
                className="w-7 h-7 rounded-md hover:bg-white/[0.08] text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Collapse chats"
                aria-label="Collapse chats"
              >
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M17.653 7.008A1.5 1.5 0 0 1 19 8.5v7a1.5 1.5 0 0 1-1.347 1.492L17.5 17h-11a1.5 1.5 0 0 1-1.492-1.347L5 15.5v-7A1.5 1.5 0 0 1 6.5 7h11zM6.5 8a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5H9V8zm3.5 8h7.5a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5H10z" />
                </svg>
              </button>
              <span className="text-xs font-semibold text-zinc-200">Chats</span>
            </div>

            {/* New Chat Button */}
            <button
              onClick={() => {
                startNewChat();
                toast.success("Started new conversation thread");
              }}
              className="w-7 h-7 rounded-md hover:bg-white/[0.08] text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              title="New chat"
            >
              <Plus size={15} />
            </button>
          </div>

          {/* Threads List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 no-scrollbar text-xs">
            {(chatThreads || []).map((thread) => {
              const isActive = thread.id === currentChatId || (!currentChatId && thread === chatThreads[0]);
              return (
                <div
                  key={thread.id}
                  onClick={() => switchChat(thread.id)}
                  data-testid="chat-thread-row"
                  className={`group w-full px-2.5 py-2 rounded-lg text-left transition-all cursor-pointer flex items-center justify-between gap-2 text-xs relative ${
                    isActive 
                      ? "bg-white/10 text-white font-medium shadow-xs" 
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                  }`}
                >
                  <span className="truncate flex-1 text-[11px] leading-tight">
                    {thread.title || "New Chat"}
                  </span>
                  
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] text-zinc-500 font-mono">
                      {formatRelativeTime(thread.updatedAt || Date.now())}
                    </span>
                    {/* Delete Thread Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteChat(thread.id);
                        toast.info("Deleted thread");
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-rose-400 text-zinc-500 transition-opacity"
                      title="Delete thread"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div data-testid="chat-threads-sidebar-divider" className="h-px bg-white/[0.06] w-full" />
        </aside>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          2. MAIN CHAT COLUMN (figmake-chat-column & figmake-chat-content)
      ───────────────────────────────────────────────────────────────────────────── */}
      <div 
        className="flex-1 flex flex-col h-full bg-[#18181B] overflow-hidden min-w-0"
        data-testid="figmake-chat-column"
      >
        {/* Top Header: Doc Selector + Thread Name + History + New Chat */}
        <div 
          className="h-11 border-b border-white/[0.08] px-3 flex items-center justify-between shrink-0 bg-[#1E1E1E]"
          data-testid="chat-threads-header"
        >
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            {/* If threads sidebar is collapsed, show Expand chats button in toggle slot */}
            {!threadsSidebarOpen && (
              <div data-testid="chat-threads-header-toggle-slot" className="shrink-0">
                <button
                  onClick={() => setThreadsSidebarOpen(true)}
                  className="w-7 h-7 rounded-md hover:bg-white/[0.08] text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="Expand chats"
                  aria-label="Expand chats"
                >
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M17.653 7.008A1.5 1.5 0 0 1 19 8.5v7a1.5 1.5 0 0 1-1.347 1.492L17.5 17h-11a1.5 1.5 0 0 1-1.492-1.347L5 15.5v-7A1.5 1.5 0 0 1 6.5 7h11zM10 16h7.5a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5H10zM6.5 8a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5H9V8zm6.647 2.146a.5.5 0 0 1 .707 0l1.5 1.5a.5.5 0 0 1 0 .707l-1.5 1.5a.5.5 0 1 1-.707-.707L14.293 12l-1.146-1.146a.5.5 0 0 1 0-.707" />
                  </svg>
                </button>
              </div>
            )}

            <button
              onClick={onBack}
              className="w-6 h-6 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
              title="Back to CMS Dashboard"
            >
              <ArrowLeft size={13} />
            </button>

            {/* Document Title / Target Section Menu */}
            <div className="relative min-w-0">
              <button
                onClick={() => setDocMenuOpen(!docMenuOpen)}
                className="flex items-center gap-1 text-xs font-semibold text-zinc-200 hover:text-white transition-colors cursor-pointer truncate max-w-[170px]"
              >
                <span className="truncate">{currentThread.title || "Design modern user interface"}</span>
                <ChevronDown size={11} className="text-zinc-500 shrink-0" />
              </button>

              {docMenuOpen && (
                <div className="absolute top-full mt-1.5 left-0 w-60 bg-[#252528] border border-white/10 rounded-xl shadow-2xl p-1 z-50 text-xs flex flex-col gap-0.5">
                  <div className="px-2.5 py-1.5 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Switch Section Target</div>
                  {[
                    { id: "projects", label: "Projects Database" },
                    { id: "profile", label: "Profile & Bio" },
                    { id: "skills", label: "Skills Matrix" },
                    { id: "experience", label: "Experience Timeline" },
                    { id: "tokens", label: "Design Tokens" },
                    { id: "chatbot", label: "Chatbot Auditor" }
                  ].map((sec) => (
                    <button
                      key={sec.id}
                      onClick={() => {
                        onSelectTargetSection(sec.id);
                        setDocMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer flex justify-between ${
                        targetSection === sec.id ? "bg-[#0D99FF]/20 text-[#0D99FF] font-semibold" : "text-zinc-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span>{sec.label}</span>
                      {targetSection === sec.id && <Check size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Actions: Workspace tag, Version History, New Chat */}
          <div 
            className="flex items-center gap-1.5 shrink-0 text-zinc-400"
            data-testid="chat-threads-header-actions"
          >
            <span className="text-[10px] text-zinc-500 font-medium px-1.5 py-0.5 rounded bg-white/[0.04]">Workspace</span>

            {/* Version History Clock */}
            <div className="relative">
              <button
                onClick={() => setVersionDropdownOpen(!versionDropdownOpen)}
                data-testid="version-history-button"
                className="w-7 h-7 rounded hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
                title="Version History"
              >
                <Clock size={14} />
              </button>

              {versionDropdownOpen && (
                <div className="absolute top-full mt-1.5 right-0 w-64 bg-[#252528] border border-white/10 rounded-xl shadow-2xl p-1 z-50 text-xs flex flex-col gap-1 max-h-72 overflow-y-auto no-scrollbar">
                  <div className="px-2 py-1 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Version Checkpoints</div>
                  {[...versions].reverse().map((v) => (
                    <button
                      key={v.id}
                      onClick={() => {
                        handleRevert(v);
                        setVersionDropdownOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center justify-between text-[11px] ${
                        v.id === currentVersionId ? "bg-[#0D99FF]/20 text-[#0D99FF] font-semibold" : "text-zinc-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <div className="flex flex-col truncate">
                        <span className="font-medium truncate">{v.label}</span>
                        <span className="text-[9px] font-mono text-zinc-500">{new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <span className="font-mono text-[10px] px-1 rounded bg-white/5">v{v.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* New Chat Button */}
            <button
              onClick={() => {
                startNewChat();
                toast.success("Started new conversation thread");
              }}
              className="w-7 h-7 rounded hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
              title="New Chat"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>

        {/* ── Scrollable Chat Messages Feed ── */}
        <div 
          className="flex-1 overflow-y-auto p-3.5 flex flex-col gap-3.5 no-scrollbar text-xs"
          data-testid="code-chat-messages"
        >
          {/* Active Generation Live Pill */}
          {isGenerating && (
            <div className="p-3 bg-white/[0.04] border border-[#0D99FF]/30 rounded-xl flex items-center justify-between text-xs animate-pulse">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-[#0D99FF] animate-spin" />
                <span className="font-medium text-white">Generating updates...</span>
              </div>
              <span className="font-mono text-[11px] text-[#0D99FF]">
                Worked for {elapsedSeconds}s
              </span>
            </div>
          )}

          {/* Message Stream */}
          {messages.map((m, idx) => (
            <div key={m.id || idx} className="flex flex-col gap-1.5">
              {/* ──────────────── USER MESSAGE ──────────────── */}
              {m.type === "user" && (
                <div 
                  className="self-end max-w-[92%] flex flex-col items-end gap-1.5"
                  data-testid="user-chat-message"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex flex-col items-end gap-1">
                      {/* Attached file chips in user message */}
                      {m.attachments && m.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 justify-end">
                          {m.attachments.map((att) => (
                            <button
                              key={att.id}
                              onClick={() => {
                                if (att.content) {
                                  navigator.clipboard.writeText(att.content);
                                  toast.success(`Copied ${att.name} content`);
                                }
                              }}
                              data-testid={`file-attachment-chip-${att.id}`}
                              className="px-2 py-1 rounded-lg bg-black/40 hover:bg-black/60 border border-white/10 text-[10px] text-zinc-300 font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                              title="Click to copy attachment"
                            >
                              <Paperclip size={10} className="text-[#0D99FF]" />
                              <span>{att.name}</span>
                              <span className="px-1 py-0.2 rounded bg-white/10 text-[9px] uppercase font-bold text-zinc-400">
                                {att.type}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Image Preview if uploaded */}
                      {m.image && (
                        <img src={m.image} alt="Upload" className="max-h-36 rounded-lg object-cover border border-white/10" />
                      )}

                      {/* Message Content Bubble */}
                      <div className="bg-[#2D2D30] text-zinc-100 p-3 rounded-2xl rounded-tr-xs border border-white/[0.08] text-xs leading-relaxed shadow-sm">
                        <p className="whitespace-pre-wrap">{m.content}</p>
                      </div>

                      {/* User Message Footer: Timestamp + Actions Dropdown */}
                      <div className="flex items-center gap-2 text-[10px] text-zinc-500 pr-1">
                        <span>{m.timestamp || "Just now"}</span>
                        <div className="relative">
                          <button
                            onClick={() => setActiveMessageMenuId(activeMessageMenuId === m.id ? null : m.id)}
                            className="hover:text-zinc-300 p-0.5 rounded transition-colors"
                            title="More options"
                          >
                            <MoreHorizontal size={12} />
                          </button>
                          {activeMessageMenuId === m.id && (
                            <div className="absolute right-0 top-full mt-1 w-32 bg-[#252528] border border-white/10 rounded-xl shadow-2xl p-1 z-50 flex flex-col gap-0.5">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(m.content || "");
                                  toast.success("Copied prompt to clipboard");
                                  setActiveMessageMenuId(null);
                                }}
                                className="w-full text-left px-2 py-1.5 rounded hover:bg-white/10 text-zinc-300 text-[10px] flex items-center gap-1.5"
                              >
                                <Copy size={10} />
                                <span>Copy prompt</span>
                              </button>
                              <button
                                onClick={() => {
                                  setPromptText(m.content || "");
                                  setActiveMessageMenuId(null);
                                  textareaRef.current?.focus();
                                }}
                                className="w-full text-left px-2 py-1.5 rounded hover:bg-white/10 text-zinc-300 text-[10px] flex items-center gap-1.5"
                              >
                                <Edit3 size={10} />
                                <span>Edit prompt</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* LK User Avatar Circle */}
                    <div 
                      className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-500 text-white font-bold text-[10px] flex items-center justify-center shrink-0 shadow-sm mt-0.5"
                      title="User: LK"
                    >
                      LK
                    </div>
                  </div>
                </div>
              )}

              {/* ──────────────── ASSISTANT MESSAGE ──────────────── */}
              {m.type === "bot" && (() => {
                const isReasoningOpen = openReasoningIds[m.id] !== undefined ? openReasoningIds[m.id] : (m.reasoningOpen ?? false);
                const todos = (m.todoList && m.todoList.length > 0) ? m.todoList : [
                  { id: `t1-${m.id}`, text: "Rebuild target section schema components", done: true },
                  { id: `t2-${m.id}`, text: "Apply verified JSON mutations to local content", done: true },
                  { id: `t3-${m.id}`, text: "Hot-reload Astro live preview canvas", done: true }
                ];
                const files = (m.modifiedFiles && m.modifiedFiles.length > 0) ? m.modifiedFiles : ["projects.json", "profile.json"];
                const shellCommands = (m.shellCommands && m.shellCommands.length > 0) ? m.shellCommands : [
                  { cmd: 'grep -n "from.*ProfilePage\\|from.*SkillsPage" src/app/App.tsx', output: '9:import { ProfilePage } from "./components/ProfilePage";\n11:import { SkillsPage } from "./components/SkillsPage";' }
                ];
                const workedTime = m.workedTime || "Worked for 1m 13s";

                return (
                  <div 
                    className="self-start max-w-[96%] flex flex-col gap-2.5 bg-[#212124] border border-white/[0.08] text-zinc-200 p-3.5 rounded-2xl rounded-tl-xs shadow-sm"
                    data-testid="assistant-chat-messages-v2"
                  >
                    {/* Top Bar: Worked For Xm Ys Badge + Reasoning Accordion */}
                    <div className="flex flex-col gap-1.5">
                      <button
                        onClick={() => {
                          toggleReasoningOpen(m.id);
                          setOpenReasoningIds(prev => ({ ...prev, [m.id]: !isReasoningOpen }));
                        }}
                        className="w-fit flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.1] text-[11px] text-zinc-300 font-medium transition-colors cursor-pointer"
                      >
                        <Clock size={11} className="text-[#0D99FF]" />
                        <span>{workedTime}</span>
                        <span className="text-zinc-500">·</span>
                        <span className="text-zinc-400">Reasoning</span>
                        <ChevronRight 
                          size={12} 
                          className={`text-zinc-500 transition-transform ${isReasoningOpen ? "rotate-90" : ""}`} 
                        />
                      </button>

                      {/* Expandable Reasoning Accordion */}
                      {isReasoningOpen && (
                        <div className="p-3 bg-black/40 border border-white/5 rounded-xl flex flex-col gap-2.5 text-[11px] leading-relaxed text-zinc-300 animate-in fade-in duration-150">
                          <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
                            <Brain size={12} className="text-[#8B5CF6]" />
                            Chain of Thought & Plan
                          </span>
                          <p className="whitespace-pre-wrap text-zinc-400">
                            {m.reasoningText || "The user requested updates to the portfolio. Inspected application state, verified schema integrity, applied verified patches to local content JSON, and triggered live HMR reload."}
                          </p>

                          {/* Shell command outputs */}
                          {shellCommands.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                                <Terminal size={10} />
                                Ran {shellCommands.length} commands
                              </span>
                              {shellCommands.map((cmd, cIdx) => (
                                <div key={cIdx} className="p-2 bg-black/60 rounded-lg font-mono text-[10px] text-zinc-300 border border-white/5">
                                  <div className="text-zinc-400">$ {cmd.cmd}</div>
                                  {cmd.output && <div className="text-emerald-400/90 whitespace-pre-wrap mt-1">{cmd.output}</div>}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* To-Do List Checklist (figmake.todoList.item-X) */}
                    <div className="p-2.5 bg-black/25 border border-white/5 rounded-xl flex flex-col gap-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                          <CheckCircle2 size={12} className="text-emerald-400" />
                          To-do list · Completed
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500">
                          {todos.filter(t => t.done).length}/{todos.length} done
                        </span>
                      </div>
                      <div className="space-y-1">
                        {todos.map((todo, tIdx) => (
                          <div
                            key={todo.id || tIdx}
                            onClick={() => toggleTodoItem(m.id, todo.id)}
                            data-testid={`figmake.todoList.item-${tIdx}`}
                            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer text-[11px]"
                          >
                            {todo.done ? (
                              <CheckSquare size={13} className="text-emerald-400 shrink-0" />
                            ) : (
                              <Square size={13} className="text-zinc-500 shrink-0" />
                            )}
                            <span className={todo.done ? "line-through text-zinc-400" : "text-zinc-200"}>
                              {todo.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Modified / Touched Files Chips */}
                    {files.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-[10px] text-zinc-500 font-mono">Edited:</span>
                        {files.map((file, fIdx) => (
                          <button
                            key={fIdx}
                            onClick={() => handleOpenFileInFilesTab(file)}
                            className="px-2 py-0.5 rounded-md bg-white/[0.05] hover:bg-[#0D99FF]/20 hover:text-[#0D99FF] border border-white/[0.08] text-[10px] font-mono text-zinc-300 flex items-center gap-1 transition-colors cursor-pointer"
                            title={`Click to open ${file} in Files Editor`}
                          >
                            <FileText size={10} />
                            <span>{file}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Main Assistant Content */}
                    <div className="text-xs leading-relaxed text-zinc-200 whitespace-pre-wrap">
                      {m.content}
                    </div>

                    {/* Version Milestone Header & Footer (version-title-X) */}
                    <div 
                      className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-[10px] text-zinc-400"
                      data-testid={`version-title-${m.id}`}
                    >
                      <div className="flex items-center gap-1.5 font-medium text-zinc-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>{m.versionTitle || "Update forms one by one"}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span>{m.timestamp || "8:57 PM"}</span>

                        {/* Sentiment Thumbs Feedback */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setMessageSentiment(m.id, "positive");
                              toast.success("Feedback submitted: Helpful response");
                            }}
                            data-testid="code-chat-sentiment-button-positive"
                            className={`p-1 rounded hover:bg-white/10 transition-colors cursor-pointer ${
                              m.sentiment === "positive" ? "text-emerald-400 bg-emerald-500/10" : "text-zinc-500 hover:text-zinc-200"
                            }`}
                            title="Good response"
                          >
                            <ThumbsUp size={11} />
                          </button>
                          <button
                            onClick={() => {
                              setMessageSentiment(m.id, "negative");
                              toast.info("Feedback recorded");
                            }}
                            data-testid="code-chat-sentiment-button-negative"
                            className={`p-1 rounded hover:bg-white/10 transition-colors cursor-pointer ${
                              m.sentiment === "negative" ? "text-rose-400 bg-rose-500/10" : "text-zinc-500 hover:text-zinc-200"
                            }`}
                            title="Bad response"
                          >
                            <ThumbsDown size={11} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}


              {/* Error Message */}
              {m.type === "error" && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/25 text-rose-200 rounded-xl text-xs flex items-start gap-2 shadow-sm">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5 text-rose-400" />
                  <span className="leading-relaxed font-sans">{cleanErrorMessage(m.content)}</span>
                </div>
              )}
            </div>
          ))}

          {/* Diff Confirmation Banner */}
          {ghostDiff && (
            <div className="p-3 bg-[#0D99FF]/10 border border-[#0D99FF]/30 rounded-xl flex flex-col gap-2 mt-2">
              <span className="font-semibold text-white text-xs">Review AI Changes</span>
              <p className="text-[11px] text-zinc-300">Live preview updated on canvas. Accept to save revision.</p>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleAccept}
                  className="flex-1 py-1.5 bg-[#0D99FF] hover:bg-[#0080FF] text-white rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  Accept Changes
                </button>
                <button
                  onClick={handleDiscard}
                  className="py-1.5 px-3 bg-white/10 hover:bg-white/20 text-zinc-300 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                >
                  Discard
                </button>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* ── 3. Prompter Composer Dock (code-chat-chat-box) ── */}
        <div 
          className="p-3 border-t border-white/[0.08] bg-[#1E1E1E] flex flex-col gap-2 shrink-0"
          data-testid="code-chat-chat-box"
        >
          {/* Draft Attachments Preview Row */}
          {(draftAttachments.length > 0 || pendingImage) && (
            <div className="flex flex-wrap gap-1.5 pb-1">
              {pendingImage && (
                <div className="flex items-center gap-1.5 p-1 bg-black/50 border border-white/10 rounded-lg">
                  <img src={pendingImage} alt="Preview" className="w-6 h-6 rounded object-cover" />
                  <span className="text-[10px] text-zinc-300 font-mono">Image attached</span>
                  <button onClick={() => setPendingImage(null)} className="text-zinc-500 hover:text-white p-0.5">
                    <X size={10} />
                  </button>
                </div>
              )}
              {draftAttachments.map((att) => (
                <div key={att.id} className="flex items-center gap-1.5 px-2 py-1 bg-black/40 border border-white/10 rounded-lg text-[10px] font-mono text-zinc-300">
                  <Paperclip size={10} className="text-[#0D99FF]" />
                  <span className="truncate max-w-[120px]">{att.name}</span>
                  <button onClick={() => removeDraftAttachment(att.id)} className="text-zinc-500 hover:text-white p-0.5">
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="w-full bg-[#141414] border border-white/10 focus-within:border-[#0D99FF]/60 rounded-2xl p-2.5 flex flex-col gap-2 shadow-inner transition-colors">
            {/* Hidden File Inputs */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
              data-testid="image-attachment-input"
            />
            <input
              type="file"
              ref={codeFileInputRef}
              onChange={handleCodeFileUpload}
              className="hidden"
            />

            {/* Prompt Textarea */}
            <textarea
              ref={textareaRef}
              rows={2}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask for changes"
              className="w-full bg-transparent border-none text-xs text-zinc-100 placeholder-zinc-500 outline-none resize-none font-sans leading-relaxed"
              disabled={isGenerating}
            />

            {/* Composer Toolbar Row */}
            <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
              {/* Left Controls: Plus + Mode Picker + Model Picker */}
              <div className="flex items-center gap-1 text-zinc-400">
                {/* Plus Button with Popover */}
                <div className="relative">
                  <button
                    onClick={() => setMoreActionsOpen(!moreActionsOpen)}
                    data-testid="chat-more-actions-button"
                    className="p-1 rounded-md hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                    title="Attach files or snippets"
                  >
                    <Plus size={14} />
                  </button>

                  {moreActionsOpen && (
                    <div 
                      className="absolute bottom-full mb-2 left-0 w-52 bg-[#252528] border border-white/10 rounded-xl shadow-2xl p-1 z-50 text-xs flex flex-col gap-0.5 animate-in fade-in duration-100"
                      data-testid="chat-more-actions-popover-outlet"
                    >
                      <button
                        onClick={() => {
                          setMoreActionsOpen(false);
                          codeFileInputRef.current?.click();
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white flex items-center gap-2 transition-colors cursor-pointer text-[11px]"
                      >
                        <FileText size={12} className="text-[#0D99FF]" />
                        <span>Attach file...</span>
                      </button>
                      <button
                        onClick={() => {
                          setMoreActionsOpen(false);
                          setSnippetModalOpen(true);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white flex items-center gap-2 transition-colors cursor-pointer text-[11px]"
                      >
                        <Code size={12} className="text-amber-400" />
                        <span>Paste code snippet...</span>
                      </button>
                      <button
                        onClick={() => {
                          setMoreActionsOpen(false);
                          fileInputRef.current?.click();
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white flex items-center gap-2 transition-colors cursor-pointer text-[11px]"
                      >
                        <Folder size={12} className="text-emerald-400" />
                        <span>Upload screenshot...</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Mode Picker: Build ⌄ */}
                <div className="relative">
                  <button
                    onClick={() => setModeDropdownOpen(!modeDropdownOpen)}
                    data-testid="chat-mode-picker-trigger"
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <span>{promptExecutionMode}</span>
                    <ChevronDown size={10} className="text-zinc-500" />
                  </button>

                  {modeDropdownOpen && (
                    <div className="absolute bottom-full mb-2 left-0 w-44 bg-[#252528] border border-white/10 rounded-xl shadow-2xl p-1 z-50 text-xs flex flex-col gap-0.5">
                      {(["Auto", "Fast", "Planning"] as const).map((mode) => (
                        <button
                          key={mode}
                          onClick={() => {
                            setPromptExecutionMode(mode);
                            setModeDropdownOpen(false);
                          }}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] flex items-center justify-between transition-colors ${
                            promptExecutionMode === mode ? "bg-[#0D99FF]/20 text-[#0D99FF] font-semibold" : "text-zinc-300 hover:bg-white/10"
                          }`}
                        >
                          <span>{mode} Mode</span>
                          {promptExecutionMode === mode && <Check size={11} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Model Picker: Auto ⌄ */}
                <div className="relative">
                  <button
                    onClick={() => setModelDropdownOpen(!modelDropdownOpen)}
                    data-testid="chat-box-model-picker-trigger"
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <span className="truncate max-w-[85px]">{activeModel.title.split(" ")[0]}</span>
                    <ChevronDown size={10} className="text-zinc-500" />
                  </button>

                  {modelDropdownOpen && (
                    <div className="absolute bottom-full mb-2 left-0 w-64 bg-[#252528] border border-white/10 rounded-xl shadow-2xl p-1 z-50 text-xs flex flex-col gap-0.5">
                      <div className="px-2 py-1 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">AI Models</div>
                      {modelConfigs.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => {
                            setActiveModelId(m.id);
                            setModelDropdownOpen(false);
                            toast.info(`Switched model to ${m.title}`);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center justify-between text-[11px] ${
                            m.id === activeModelId ? "bg-[#0D99FF]/20 text-[#0D99FF] font-semibold" : "text-zinc-300 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <div className="flex flex-col truncate">
                            <span className="truncate">{m.title}</span>
                            <span className="text-[9px] font-mono text-zinc-500">{m.model}</span>
                          </div>
                          {m.id === activeModelId && <Check size={12} />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Controls: Voice Mic + Submit ↑ */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={toggleVoiceInput}
                  className={`p-1 rounded-md transition-colors cursor-pointer ${
                    isRecording ? "text-rose-400 bg-rose-500/20 animate-pulse" : "text-zinc-400 hover:text-white"
                  }`}
                  title="Voice input"
                >
                  <Mic size={14} />
                </button>

                <button
                  onClick={handleSend}
                  disabled={(!promptText.trim() && draftAttachments.length === 0 && !pendingImage) || isGenerating}
                  data-testid="code-chat-send-button"
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    (promptText.trim() || draftAttachments.length > 0 || pendingImage) && !isGenerating
                      ? "bg-white text-black shadow-md hover:scale-105 active:scale-95"
                      : "bg-white/10 text-zinc-500 cursor-not-allowed"
                  }`}
                  title="Send message"
                >
                  <ArrowUp size={13} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Snippet Modal */}
      {snippetModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md bg-[#1E1E22] border border-white/10 rounded-2xl shadow-2xl p-4 flex flex-col gap-3 text-zinc-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-bold text-xs text-white">Paste Code Snippet</span>
              <button onClick={() => setSnippetModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={14} />
              </button>
            </div>
            <input
              type="text"
              placeholder="Filename (e.g. Navigation.tsx)"
              value={snippetTitle}
              onChange={(e) => setSnippetTitle(e.target.value)}
              className="bg-[#141414] border border-white/10 rounded-lg p-2 text-xs text-white outline-none"
            />
            <textarea
              rows={6}
              placeholder="Paste code or markdown here..."
              value={snippetCode}
              onChange={(e) => setSnippetCode(e.target.value)}
              className="bg-[#141414] border border-white/10 rounded-lg p-2 font-mono text-xs text-white outline-none resize-none"
            />
            <button
              onClick={handleAddSnippet}
              className="py-1.5 bg-[#0D99FF] text-white rounded-lg text-xs font-semibold hover:bg-[#0080FF] transition-colors"
            >
              Attach Snippet
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
