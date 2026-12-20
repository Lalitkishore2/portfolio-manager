import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Version {
  id: number;
  timestamp: number;
  label: string;
  data: any;
}

export interface ModelConfig {
  id: string;
  title: string;
  provider: "local-ollama" | "gemini" | "anthropic" | "openai" | "groq" | "openrouter";
  model: string;
  baseUrl?: string;
  apiKey?: string;
}

export interface DevicePreset {
  id: string;
  name: string;
  category: "Mobile" | "Tablet" | "Desktop";
  width: number;
  height: number;
  borderRadius?: number;
  hasNotch?: boolean;
}

export const DEVICE_PRESETS: DevicePreset[] = [
  // Mobile
  { id: "iphone-duo-closed", name: "iPhone Duo, Closed", category: "Mobile", width: 390, height: 844, borderRadius: 48, hasNotch: true },
  { id: "iphone-duo-open", name: "iPhone Duo, Open", category: "Mobile", width: 780, height: 844, borderRadius: 32, hasNotch: false },
  { id: "iphone-18-pro", name: "iPhone 18 Pro", category: "Mobile", width: 402, height: 874, borderRadius: 52, hasNotch: true },
  { id: "iphone-18-pro-max", name: "iPhone 18 Pro Max", category: "Mobile", width: 440, height: 956, borderRadius: 54, hasNotch: true },
  { id: "iphone-17", name: "iPhone 17", category: "Mobile", width: 393, height: 852, borderRadius: 48, hasNotch: true },
  // Tablet
  { id: "ipad-mini-8-3", name: "iPad mini 8.3", category: "Tablet", width: 744, height: 1133, borderRadius: 28, hasNotch: false },
  { id: "surface-pro-8", name: "Surface Pro 8", category: "Tablet", width: 912, height: 1368, borderRadius: 16, hasNotch: false },
  { id: "ipad-pro-11", name: 'iPad Pro 11"', category: "Tablet", width: 834, height: 1194, borderRadius: 32, hasNotch: false },
  { id: "ipad-pro-12-9", name: 'iPad Pro 12.9"', category: "Tablet", width: 1024, height: 1366, borderRadius: 36, hasNotch: false },
  { id: "android-expanded", name: "Android Expanded", category: "Tablet", width: 800, height: 1280, borderRadius: 24, hasNotch: false },
  // Desktop
  { id: "macbook-air", name: "MacBook Air", category: "Desktop", width: 1280, height: 832, borderRadius: 16, hasNotch: false },
  { id: "macbook-pro-14", name: 'MacBook Pro 14"', category: "Desktop", width: 1512, height: 982, borderRadius: 18, hasNotch: false },
  { id: "macbook-pro-16", name: 'MacBook Pro 16"', category: "Desktop", width: 1728, height: 1117, borderRadius: 20, hasNotch: false },
  { id: "tv", name: "TV", category: "Desktop", width: 1920, height: 1080, borderRadius: 6, hasNotch: false }
];

export const DEFAULT_MODELS: ModelConfig[] = [
  { id: "build", title: "Build (Default AI)", provider: "gemini", model: "gemini-1.5-flash" },
  { id: "gemini-pro", title: "Gemini 2.5 Pro", provider: "gemini", model: "gemini-2.5-pro" },
  { id: "claude-sonnet", title: "Claude 3.7 Sonnet", provider: "openrouter", model: "anthropic/claude-3.7-sonnet" },
  { id: "openai-o3", title: "OpenAI o3-mini", provider: "openrouter", model: "openai/o3-mini" },
  { id: "groq-llama", title: "Groq Llama 3.3 70B", provider: "groq", model: "llama-3.3-70b-versatile" },
  { id: "local-ollama", title: "Ollama Local (11434)", provider: "local-ollama", model: "qwen2.5-coder", baseUrl: "http://localhost:11434" },
  { id: "deepseek-r1", title: "DeepSeek R1 (OpenRouter)", provider: "openrouter", model: "deepseek/deepseek-r1" },
];

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

export interface AttachmentItem {
  id: string;
  name: string;
  type: string; // "TSX" | "Markdown" | "JSON" | "File" | "Image"
  content?: string;
  size?: string;
}

export interface ShellCommandItem {
  cmd: string;
  output?: string;
}

export interface MakeMessage {
  id: string;
  type: "user" | "bot" | "error" | "reasoning";
  content?: string;
  image?: string;
  steps?: string[];
  label?: string;
  expanded?: boolean;
  versionName?: string;
  // Figma Make Enhancements:
  workedTime?: string; // e.g. "Worked for 1m 13s"
  reasoningText?: string;
  reasoningOpen?: boolean;
  todoList?: TodoItem[];
  modifiedFiles?: string[];
  versionTitle?: string;
  timestamp?: string;
  attachments?: AttachmentItem[];
  sentiment?: "positive" | "negative" | null;
  shellCommands?: ShellCommandItem[];
}

export interface ChatThread {
  id: string;
  title: string;
  messages: MakeMessage[];
  updatedAt: number;
}

interface MakeState {
  siteDocument: any;
  setSiteDocument: (doc: any) => void;
  
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  
  // Canvas Tabs
  activeCanvasTab: "browser" | "files";
  setActiveCanvasTab: (tab: "browser" | "files") => void;
  selectedFileKey: string;
  setSelectedFileKey: (key: string) => void;

  // Figma Make Preview & Scaling Settings
  previewDeviceType: "window" | "device";
  setPreviewDeviceType: (t: "window" | "device") => void;
  viewportPreset: "fullscreen" | "desktop" | "tablet" | "mobile";
  setViewportPreset: (preset: "fullscreen" | "desktop" | "tablet" | "mobile") => void;
  customFrameWidth: number;
  customFrameHeight: number;
  setCustomFrameDimensions: (w: number, h: number) => void;
  previewSettingsOpen: boolean;
  setPreviewSettingsOpen: (open: boolean) => void;
  selectedDeviceName: string;
  setSelectedDeviceName: (name: string) => void;
  deviceBezelColor: "Lavender" | "Space Gray" | "Silver" | "Midnight";
  setDeviceBezelColor: (color: "Lavender" | "Space Gray" | "Silver" | "Midnight") => void;
  canvasBackgroundColor: string;
  setCanvasBackgroundColor: (color: string) => void;
  editSubTool: "select" | "copy" | "annotate" | "draw";
  setEditSubTool: (tool: "select" | "copy" | "annotate" | "draw") => void;

  // UI State
  leftOpen: boolean;
  setLeftOpen: (open: boolean) => void;
  rightOpen: boolean;
  setRightOpen: (open: boolean) => void;
  previewMode: "desktop" | "tablet" | "mobile" | "fluid";
  setPreviewMode: (mode: "desktop" | "tablet" | "mobile" | "fluid") => void;
  isInspectEnabled: boolean;
  setIsInspectEnabled: (enabled: boolean) => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  autoFitZoom: boolean;
  setAutoFitZoom: (auto: boolean) => void;
  gridEnabled: boolean;
  setGridEnabled: (enabled: boolean) => void;
  snapEnabled: boolean;
  setSnapEnabled: (enabled: boolean) => void;
  activeSlideOver: "audit" | "settings" | null;
  setActiveSlideOver: (mode: "audit" | "settings" | null) => void;
  leftTab: "pages" | "layers";
  setLeftTab: (tab: "pages" | "layers") => void;
  inspectTab: "properties" | "chat" | "audit" | "code" | "versions";
  setInspectTab: (tab: "properties" | "chat" | "audit" | "code" | "versions") => void;
  
  // AI State
  generationState: "idle" | "generating" | "result";
  setGenerationState: (state: "idle" | "generating" | "result") => void;
  promptText: string;
  setPromptText: (text: string) => void;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  provider: string;
  setProvider: (provider: string) => void;
  pendingImage: string | null;
  setPendingImage: (img: string | null) => void;

  // Continue-style Model & Execution Configuration
  modelConfigs: ModelConfig[];
  activeModelId: string;
  setActiveModelId: (id: string) => void;
  addModelConfig: (cfg: ModelConfig) => void;
  updateModelConfig: (id: string, patch: Partial<ModelConfig>) => void;
  promptExecutionMode: "Auto" | "Fast" | "Planning";
  setPromptExecutionMode: (mode: "Auto" | "Fast" | "Planning") => void;
  modelConfigModalOpen: boolean;
  setModelConfigModalOpen: (open: boolean) => void;
  
  // Chat History & Threads Sidebar
  threadsSidebarOpen: boolean;
  setThreadsSidebarOpen: (open: boolean) => void;
  chatThreads: ChatThread[];
  currentChatId: string | null;
  historyOpen: boolean;
  setHistoryOpen: (open: boolean) => void;
  startNewChat: () => void;
  switchChat: (id: string) => void;
  deleteChat: (id: string) => void;
  
  messages: MakeMessage[];
  setMessages: (msgs: MakeMessage[] | ((prev: MakeMessage[]) => MakeMessage[])) => void;
  ghostDiff: any | null;
  setGhostDiff: (diff: any | null) => void;
  
  // Draft attachments & message enhancements
  draftAttachments: AttachmentItem[];
  addDraftAttachment: (att: AttachmentItem) => void;
  removeDraftAttachment: (id: string) => void;
  clearDraftAttachments: () => void;
  toggleTodoItem: (messageId: string, todoId: string) => void;
  setMessageSentiment: (messageId: string, sentiment: "positive" | "negative") => void;
  toggleReasoningOpen: (messageId: string) => void;
  
  // Audit State
  isAuditing: boolean;
  setIsAuditing: (isAuditing: boolean) => void;
  auditReport: any | null;
  setAuditReport: (report: any | null) => void;
  auditFilter: "all" | "error" | "warning" | "info";
  setAuditFilter: (filter: "all" | "error" | "warning" | "info") => void;
  
  versions: Version[];
  currentVersionId: number;
  addVersion: (label: string, data: any) => void;
  revertToVersion: (id: number) => void;
  
  updateSelectedNodeData: (patch: any) => void;
}

export const useMakeStore = create<MakeState>()(
  persist(
    (set, get) => ({
      siteDocument: {},
      setSiteDocument: (doc) => set({ siteDocument: doc }),
      
      selectedNodeId: null,
      setSelectedNodeId: (id) => set({ selectedNodeId: id }),
      
      // Canvas Tabs
      activeCanvasTab: "browser",
      setActiveCanvasTab: (tab) => set({ activeCanvasTab: tab }),
      selectedFileKey: "projects.json",
      setSelectedFileKey: (key) => set({ selectedFileKey: key }),

      // Figma Make Preview & Scaling Settings
      previewDeviceType: "window",
      setPreviewDeviceType: (t) => set({ previewDeviceType: t }),
      viewportPreset: "fullscreen",
      setViewportPreset: (preset) => set({ viewportPreset: preset }),
      customFrameWidth: 0,
      customFrameHeight: 0,
      setCustomFrameDimensions: (w, h) => set({ customFrameWidth: w, customFrameHeight: h }),
      previewSettingsOpen: false,
      setPreviewSettingsOpen: (open) => set({ previewSettingsOpen: open }),
      selectedDeviceName: "iPhone 17",
      setSelectedDeviceName: (name) => set({ selectedDeviceName: name }),
      deviceBezelColor: "Lavender",
      setDeviceBezelColor: (color) => set({ deviceBezelColor: color }),
      canvasBackgroundColor: "#F5F5F5",
      setCanvasBackgroundColor: (color) => set({ canvasBackgroundColor: color }),
      editSubTool: "select",
      setEditSubTool: (tool) => set({ editSubTool: tool }),

      // Continue-style Model & Execution Configuration
      modelConfigs: DEFAULT_MODELS,
      activeModelId: "build",
      setActiveModelId: (id) => set({ activeModelId: id }),
      addModelConfig: (cfg) => set((s) => ({ modelConfigs: [...s.modelConfigs, cfg] })),
      updateModelConfig: (id, patch) => set((s) => ({
        modelConfigs: s.modelConfigs.map((m) => (m.id === id ? { ...m, ...patch } : m))
      })),
      promptExecutionMode: "Auto",
      setPromptExecutionMode: (mode) => set({ promptExecutionMode: mode }),
      modelConfigModalOpen: false,
      setModelConfigModalOpen: (open) => set({ modelConfigModalOpen: open }),

      leftOpen: true,
      setLeftOpen: (open) => set({ leftOpen: open }),
      rightOpen: false,
      setRightOpen: (open) => set({ rightOpen: open }),
      previewMode: "desktop",
      setPreviewMode: (mode) => set({ previewMode: mode }),
      isInspectEnabled: true,
      setIsInspectEnabled: (enabled) => set((s) => ({
        isInspectEnabled: enabled,
        ...(enabled ? {} : { selectedNodeId: null, rightOpen: false })
      })),
      zoom: 100,
      setZoom: (zoom) => set({ zoom }),
      autoFitZoom: true,
      setAutoFitZoom: (auto) => set({ autoFitZoom: auto }),
      gridEnabled: false,
      setGridEnabled: (enabled) => set({ gridEnabled: enabled }),
      snapEnabled: false,
      setSnapEnabled: (enabled) => set({ snapEnabled: enabled }),
      activeSlideOver: null,
      setActiveSlideOver: (mode) => set({ activeSlideOver: mode }),
      leftTab: "layers",
      setLeftTab: (tab) => set({ leftTab: tab }),
      inspectTab: "properties",
      setInspectTab: (tab) => set({ inspectTab: tab }),
      generationState: "idle",
      setGenerationState: (state) => set({ generationState: state }),
      promptText: "",
      setPromptText: (text) => set({ promptText: text }),
      chatOpen: false,
      setChatOpen: (open) => set({ chatOpen: open }),
      provider: "gemini",
      setProvider: (provider) => set({ provider }),
      pendingImage: null,
      setPendingImage: (img) => set({ pendingImage: img }),
      
      // Chat History & Threads Sidebar Implementation
      threadsSidebarOpen: true,
      setThreadsSidebarOpen: (open) => set({ threadsSidebarOpen: open }),
      draftAttachments: [],
      addDraftAttachment: (att) => set((s) => ({ draftAttachments: [...s.draftAttachments, att] })),
      removeDraftAttachment: (id) => set((s) => ({ draftAttachments: s.draftAttachments.filter(a => a.id !== id) })),
      clearDraftAttachments: () => set({ draftAttachments: [] }),
      toggleTodoItem: (messageId, todoId) => set((s) => ({
        messages: s.messages.map(m => m.id === messageId ? {
          ...m,
          todoList: m.todoList?.map(t => t.id === todoId ? { ...t, done: !t.done } : t)
        } : m)
      })),
      setMessageSentiment: (messageId, sentiment) => set((s) => ({
        messages: s.messages.map(m => m.id === messageId ? { ...m, sentiment } : m)
      })),
      toggleReasoningOpen: (messageId) => set((s) => ({
        messages: s.messages.map(m => m.id === messageId ? { ...m, reasoningOpen: !m.reasoningOpen } : m)
      })),
      chatThreads: [
        {
          id: "default-thread-1",
          title: "update with this everything form 1 - 23 one by one",
          updatedAt: Date.now() - 1000 * 60 * 60 * 24 * 30 * 4, // 4mo ago
          messages: [
            {
              id: "msg-user-sample",
              type: "user",
              content: "cms-implementation-prompt.md Markdown\nupdate with this everything form 1 - 23 one by one",
              timestamp: "8:57 PM",
              attachments: [
                { id: "att-1", name: "cms-implementation-prompt.md", type: "Markdown", size: "14.2 KB" }
              ]
            },
            {
              id: "msg-assistant-sample",
              type: "bot",
              content: "All 23 parts are now implemented. Here's what was built or rebuilt in this session:\n\nCompleted screens (Parts 1–23):\n- **CMSSidebar** — 240px fixed, gradient LK avatar, pulsing live dot, exact section labels, publish button with idle/loading/success states\n- **ProjectList** — full table with PROJECT / CATEGORY / STATUS / LAST UPDATED columns, live pulse pills\n- **AnalyticsDashboard** — 3 stat cards + Recharts LineChart 30-day traffic + Referrers\n- **ChatbotAuditorScreen** — 2-panel split with query list & detail panel\n- **ProfilePage & ExperiencePage** — ArrayBuilder cards, dirty tracking + Discard/Save\n- **SkillsPage & SettingsPage** — category builder with animated TagInput chips\n- **Tokens & Theme** — verified CMS tokens and JetBrains Mono fonts",
              workedTime: "Worked for 3m 1s",
              reasoningOpen: false,
              reasoningText: "The user wants me to continue implementing everything from the spec. Let me check what's been done and what still needs to be completed based on my todo list.\n\nFrom the previous session:\n✅ AnalyticsDashboard - rebuilt\n✅ ChatbotAuditorScreen - rebuilt\n✅ ProjectList - rebuilt\n✅ ProfilePage - rebuilt\n✅ ExperiencePage - rebuilt\n⏳ SkillsPage - rebuilt\n⏳ SettingsPage - rebuilt\n\nAll components are verified and clean.",
              todoList: [
                { id: "t-1", text: "Rebuild SkillsPage and category builder", done: true },
                { id: "t-2", text: "Implement SettingsPage and connection tests", done: true },
                { id: "t-3", text: "Update CMSSidebar with publish states", done: true },
                { id: "t-4", text: "Verify App.tsx and theme CSS tokens", done: true }
              ],
              modifiedFiles: ["SkillsPage.tsx", "SettingsPage.tsx", "CMSSidebar.tsx", "App.tsx", "theme.css"],
              versionTitle: "Update forms one by one",
              timestamp: "8:57 PM",
              sentiment: "positive",
              shellCommands: [
                { cmd: 'grep -n "from.*ExperiencePage\\|from.*ProfilePage" src/app/App.tsx', output: '9:import { ProfilePage } from "./components/ProfilePage";\n10:import { ExperiencePage } from "./components/ExperiencePage";' },
                { cmd: 'grep -n "^export function" src/app/components/*.tsx', output: 'src/app/components/ProfilePage.tsx:166:export function ProfilePage()' }
              ]
            }
          ]
        }
      ],
      currentChatId: "default-thread-1",
      historyOpen: false,
      setHistoryOpen: (open) => set({ historyOpen: open }),
      startNewChat: () => set((state) => {
        const newId = crypto.randomUUID();
        const newThread: ChatThread = { id: newId, title: "New Chat", messages: [], updatedAt: Date.now() };
        return {
          chatThreads: [newThread, ...state.chatThreads],
          currentChatId: newId,
          messages: [],
          generationState: "idle",
          ghostDiff: null,
          historyOpen: false // Auto close history when starting new chat
        };
      }),
      switchChat: (id) => set((state) => {
        const thread = state.chatThreads.find(t => t.id === id);
        if (!thread) return state;
        return {
          currentChatId: id,
          messages: thread.messages,
          generationState: "idle",
          ghostDiff: null,
          historyOpen: false // close history when switching
        };
      }),
      deleteChat: (id) => set((state) => {
        const remaining = state.chatThreads.filter(t => t.id !== id);
        if (state.currentChatId === id) {
          if (remaining.length > 0) {
            return {
              chatThreads: remaining,
              currentChatId: remaining[0].id,
              messages: remaining[0].messages
            };
          } else {
            return {
              chatThreads: [],
              currentChatId: null,
              messages: []
            };
          }
        }
        return { chatThreads: remaining };
      }),
      
      messages: [
        {
          id: "msg-user-sample",
          type: "user",
          content: "cms-implementation-prompt.md Markdown\nupdate with this everything form 1 - 23 one by one",
          timestamp: "8:57 PM",
          attachments: [
            { id: "att-1", name: "cms-implementation-prompt.md", type: "Markdown", size: "14.2 KB" }
          ]
        },
        {
          id: "msg-assistant-sample",
          type: "bot",
          content: "All 23 parts are now implemented. Here's what was built or rebuilt in this session:\n\nCompleted screens (Parts 1–23):\n- **CMSSidebar** — 240px fixed, gradient LK avatar, pulsing live dot, exact section labels, publish button with idle/loading/success states\n- **ProjectList** — full table with PROJECT / CATEGORY / STATUS / LAST UPDATED columns, live pulse pills\n- **AnalyticsDashboard** — 3 stat cards + Recharts LineChart 30-day traffic + Referrers\n- **ChatbotAuditorScreen** — 2-panel split with query list & detail panel\n- **ProfilePage & ExperiencePage** — ArrayBuilder cards, dirty tracking + Discard/Save\n- **SkillsPage & SettingsPage** — category builder with animated TagInput chips\n- **Tokens & Theme** — verified CMS tokens and JetBrains Mono fonts",
          workedTime: "Worked for 3m 1s",
          reasoningOpen: false,
          reasoningText: "The user wants me to continue implementing everything from the spec. Let me check what's been done and what still needs to be completed based on my todo list.\n\nFrom the previous session:\n✅ AnalyticsDashboard - rebuilt\n✅ ChatbotAuditorScreen - rebuilt\n✅ ProjectList - rebuilt\n✅ ProfilePage - rebuilt\n✅ ExperiencePage - rebuilt\n⏳ SkillsPage - rebuilt\n⏳ SettingsPage - rebuilt\n\nAll components are verified and clean.",
          todoList: [
            { id: "t-1", text: "Rebuild SkillsPage and category builder", done: true },
            { id: "t-2", text: "Implement SettingsPage and connection tests", done: true },
            { id: "t-3", text: "Update CMSSidebar with publish states", done: true },
            { id: "t-4", text: "Verify App.tsx and theme CSS tokens", done: true }
          ],
          modifiedFiles: ["SkillsPage.tsx", "SettingsPage.tsx", "CMSSidebar.tsx", "App.tsx", "theme.css"],
          versionTitle: "Update forms one by one",
          timestamp: "8:57 PM",
          sentiment: "positive",
          shellCommands: [
            { cmd: 'grep -n "from.*ExperiencePage\\|from.*ProfilePage" src/app/App.tsx', output: '9:import { ProfilePage } from "./components/ProfilePage";\n10:import { ExperiencePage } from "./components/ExperiencePage";' },
            { cmd: 'grep -n "^export function" src/app/components/*.tsx', output: 'src/app/components/ProfilePage.tsx:166:export function ProfilePage()' }
          ]
        }
      ],
      setMessages: (updater) => set((state) => {
        const newMessages = typeof updater === "function" ? updater(state.messages) : updater;
        
        // Find or create current thread
        let threadId = state.currentChatId;
        let threads = [...state.chatThreads];
        let title = "New Chat";
        
        // Auto-generate title from first user prompt
        const firstUserMsg = newMessages.find(m => m.type === "user");
        if (firstUserMsg && firstUserMsg.content) {
          title = firstUserMsg.content.length > 30 ? firstUserMsg.content.substring(0, 30) + '...' : firstUserMsg.content;
        }

        if (!threadId) {
          threadId = crypto.randomUUID();
          threads.unshift({ id: threadId, title, messages: newMessages, updatedAt: Date.now() });
        } else {
          const idx = threads.findIndex(t => t.id === threadId);
          if (idx !== -1) {
            threads[idx] = { ...threads[idx], title, messages: newMessages, updatedAt: Date.now() };
            // Move updated thread to top
            const updated = threads.splice(idx, 1)[0];
            threads.unshift(updated);
          } else {
            threads.unshift({ id: threadId, title, messages: newMessages, updatedAt: Date.now() });
          }
        }

        return { 
          messages: newMessages,
          currentChatId: threadId,
          chatThreads: threads
        };
      }),
      
      ghostDiff: null,
      setGhostDiff: (diff) => set({ ghostDiff: diff }),
      isAuditing: false,
      setIsAuditing: (isAuditing) => set({ isAuditing }),
      auditReport: null,
      setAuditReport: (report) => set({ auditReport: report }),
      auditFilter: "all",
      setAuditFilter: (filter) => set({ auditFilter: filter }),
      
      versions: [],
      currentVersionId: 0,
      addVersion: (label, data) => set((state) => {
        const maxId = state.versions.length > 0 ? Math.max(...state.versions.map(v => v.id)) : 0;
        const newId = maxId + 1;
        return {
          versions: [...state.versions, { id: newId, timestamp: Date.now(), label, data: JSON.parse(JSON.stringify(data)) }],
          currentVersionId: newId,
          siteDocument: JSON.parse(JSON.stringify(data))
        };
      }),
      revertToVersion: (id) => set((state) => {
        const version = state.versions.find(v => v.id === id);
        if (!version) return state;
        return {
          currentVersionId: id,
          siteDocument: JSON.parse(JSON.stringify(version.data))
        };
      }),
      
      updateSelectedNodeData: (patch) => set((state) => {
        if (!state.selectedNodeId) return state;
        const [section, idOrIndex] = state.selectedNodeId.split('.');
        if (!state.siteDocument[section]) return state;

        const newDoc = JSON.parse(JSON.stringify(state.siteDocument));
        if (Array.isArray(newDoc[section])) {
          const index = newDoc[section].findIndex((item: any, i: number) => 
            item.slug === idOrIndex || i.toString() === idOrIndex
          );
          if (index !== -1) {
            newDoc[section][index] = { ...newDoc[section][index], ...patch };
          }
        } else {
           if (idOrIndex) {
             if (typeof newDoc[section] === 'object') {
               newDoc[section][idOrIndex] = patch;
             }
           } else {
             newDoc[section] = { ...newDoc[section], ...patch };
           }
        }
        return { siteDocument: newDoc };
      })
    }),
    {
      name: 'make-storage',
      partialize: (state) => ({ 
        chatThreads: state.chatThreads, 
        currentChatId: state.currentChatId,
        messages: state.messages,
        versions: state.versions,
        currentVersionId: state.currentVersionId,
        siteDocument: state.siteDocument
      }),
    }
  )
);
