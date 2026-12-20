import React, { useState, useEffect } from 'react';
import { 
  Globe, Folder, Plus, ChevronLeft, ChevronRight, RotateCw, Link2, Lock,
  Settings, Play, UploadCloud, Check, Sliders, MessageSquare, MousePointerClick,
  Monitor, Smartphone, Tablet, Maximize, X, ChevronDown
} from 'lucide-react';
import { useMakeStore, DEVICE_PRESETS } from '@/store/makeStore';
import { toast } from 'sonner';

interface StudioBrowserBarProps {
  currentPath: string;
  onNavigatePath: (path: string) => void;
  onReload: () => void;
  onOpenPublishModal: () => void;
}

export function StudioBrowserBar({
  currentPath,
  onNavigatePath,
  onReload,
  onOpenPublishModal
}: StudioBrowserBarProps) {
  const {
    activeCanvasTab,
    setActiveCanvasTab,
    selectedFileKey,
    setModelConfigModalOpen,
    isInspectEnabled,
    setIsInspectEnabled,
    previewDeviceType,
    setPreviewDeviceType,
    viewportPreset,
    setViewportPreset,
    customFrameWidth,
    customFrameHeight,
    setCustomFrameDimensions,
    previewSettingsOpen,
    setPreviewSettingsOpen,
    setPreviewMode,
    selectedDeviceName,
    setSelectedDeviceName,
    deviceBezelColor,
    setDeviceBezelColor,
    canvasBackgroundColor,
    setCanvasBackgroundColor
  } = useMakeStore();

  const [inputUrl, setInputUrl] = useState(currentPath);
  const [copiedLink, setCopiedLink] = useState(false);
  const [viewportDropdownOpen, setViewportDropdownOpen] = useState(false);
  const [deviceDropdownOpen, setDeviceDropdownOpen] = useState(false);
  const [colorDropdownOpen, setColorDropdownOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);

  useEffect(() => {
    if (activeCanvasTab === "browser") {
      setInputUrl(currentPath);
    } else {
      setInputUrl(`content/${selectedFileKey}`);
    }
  }, [currentPath, activeCanvasTab, selectedFileKey]);

  function handleUrlSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (activeCanvasTab === "browser") {
      let p = inputUrl.trim();
      if (!p.startsWith("/")) p = `/${p}`;
      onNavigatePath(p);
    }
  }

  function handleCopyUrl() {
    const fullUrl = `http://localhost:4321${currentPath === "/" ? "" : currentPath}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    toast.success("Copied preview URL to clipboard");
  }

  function handleSelectPreset(preset: "fullscreen" | "desktop" | "tablet" | "mobile") {
    setViewportPreset(preset);
    setViewportDropdownOpen(false);
    if (preset === "fullscreen") {
      setPreviewMode("fluid");
      setCustomFrameDimensions(0, 0);
    } else if (preset === "desktop") {
      setPreviewMode("desktop");
      setCustomFrameDimensions(1440, 900);
    } else if (preset === "tablet") {
      setPreviewMode("tablet");
      setCustomFrameDimensions(768, 1024);
    } else if (preset === "mobile") {
      setPreviewMode("mobile");
      setCustomFrameDimensions(390, 844);
    }
    toast.info(`Switched preview to ${preset}`);
  }

  return (
    <div className="bg-[#1E1E1E] border-b border-white/[0.08] flex flex-col shrink-0 select-none z-20 text-zinc-200" data-testid="figmake-header">
      {/* ─────────────────────────────────────────────────────────────────────────────
          ROW 1: WORKSPACE TABS & PUBLISH HEADER
          Exact match to Figma Make figmake-header-v2
      ───────────────────────────────────────────────────────────────────────────── */}
      <div className="h-10 border-b border-white/[0.06] px-3 flex items-center justify-between shrink-0" data-testid="figmake-header-v2">
        {/* Left: Canvas Tabs [ 🌐 Browser | 📁 Files | + ] */}
        <div className="flex items-center gap-1.5 shrink-0">
          <nav aria-label="Editor views" className="flex items-center gap-1 bg-[#282828] border border-white/[0.08] rounded-lg p-0.5">
            <button
              onClick={() => setActiveCanvasTab("browser")}
              data-workspace-tab="true"
              className={`px-3 py-1 rounded-md text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                activeCanvasTab === "browser"
                  ? "bg-[#1E1E1E] text-white shadow-sm font-semibold border border-white/10"
                  : "text-zinc-400 hover:text-white"
              }`}
              title="Live Browser Canvas"
            >
              <Globe size={13} className={activeCanvasTab === "browser" ? "text-[#0D99FF]" : "text-zinc-400"} />
              <span className="text-[12px]">Browser</span>
            </button>
            
            <button
              onClick={() => setActiveCanvasTab("files")}
              data-workspace-tab="true"
              className={`px-3 py-1 rounded-md text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                activeCanvasTab === "files"
                  ? "bg-[#1E1E1E] text-white shadow-sm font-semibold border border-white/10"
                  : "text-zinc-400 hover:text-white"
              }`}
              title="Content Files & Schema Editor"
            >
              <Folder size={13} className={activeCanvasTab === "files" ? "text-amber-400" : "text-zinc-400"} />
              <span className="text-[12px]">Files</span>
            </button>
          </nav>

          <button
            onClick={() => setActiveCanvasTab("files")}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="New File / Tab"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Right: Avatar H + Settings + Publish Button */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Avatar Circle: Purple 'H' Badge matching Figma Make UI */}
          <div 
            className="w-6 h-6 rounded-full bg-indigo-600 border border-indigo-400 text-white font-bold text-[11px] flex items-center justify-center shadow-xs select-none"
            title="User: H"
          >
            H
          </div>

          <button 
            onClick={() => setModelConfigModalOpen(true)}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            title="AI Models & Provider Settings"
          >
            <Settings size={14} />
          </button>

          {/* Publish Button: Signature Blue Pill */}
          <button
            onClick={onOpenPublishModal}
            className="px-3 py-1 bg-[#0D99FF] hover:bg-[#0080FF] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-[#0D99FF]/25 cursor-pointer active:scale-95"
            title="Publish local changes to repository"
          >
            <UploadCloud size={13} />
            <span>Publish</span>
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────────────────
          ROW 2: PREVIEW CONTROLS & DYNAMIC SCALING ROW
          Exact match to Figma Make figmake-header-v2-preview-row
      ───────────────────────────────────────────────────────────────────────────── */}
      <div 
        className="h-10 px-3 flex items-center justify-between shrink-0 text-xs relative gap-3 bg-[#18181A]"
        data-testid="figmake-header-v2-preview-row"
      >
        {/* Left: Address Bar Controls [ < > ↻ Running | [ / ] ] */}
        <div className="flex items-center gap-1.5 flex-1 max-w-lg min-w-0" data-testid="make-address-bar">
          <button
            onClick={() => window.history.back()}
            className="p-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Back"
            aria-label="Back"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            onClick={() => window.history.forward()}
            className="p-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Forward"
            aria-label="Forward"
          >
            <ChevronRight size={14} />
          </button>
          <button
            onClick={onReload}
            data-testid="refresh-preview-button"
            className="p-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Reload"
            aria-label="Reload"
          >
            <RotateCw size={12} />
          </button>

          {/* Server Status Pill: Green live pulsing dot + Running */}
          <div 
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-mono shrink-0 select-none"
            data-testid="make-server-status"
            title="Browser settings: Local preview server active on :4321"
            aria-label="Browser settings"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Running</span>
          </div>

          {/* Real Address Bar Input */}
          <form onSubmit={handleUrlSubmit} className="flex-1 min-w-0">
            <div className="w-full h-7 bg-[#141414] hover:bg-[#181818] focus-within:bg-[#181818] border border-white/[0.08] focus-within:border-[#0D99FF]/50 rounded-lg px-2.5 flex items-center gap-1.5 text-xs text-zinc-300 transition-colors">
              <Lock size={10} className="text-zinc-500 shrink-0" />
              <input
                type="text"
                data-testid="header-nav-toolbar-input"
                aria-label="Path to page or screen"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                disabled={activeCanvasTab === "files"}
                placeholder={activeCanvasTab === "browser" ? "/" : "content/projects.json"}
                className="w-full bg-transparent border-none outline-none font-mono text-[11px] text-zinc-200 placeholder-zinc-500 disabled:opacity-75"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="text-zinc-500 hover:text-white transition-colors shrink-0"
                title="Copy URL"
              >
                {copiedLink ? <Check size={11} className="text-emerald-400" /> : <Link2 size={11} />}
              </button>
            </div>
          </form>
        </div>

        {/* Right Controls: Preview options (Dynamic Scaling) + Show comments + Edit */}
        <div className="flex items-center gap-1.5 shrink-0 text-zinc-400">
          {/* ── Preview Options Popover Button (Figma Make Exact Feature) ── */}
          <div className="relative">
            <button
              onClick={() => setPreviewSettingsOpen(!previewSettingsOpen)}
              data-tooltip="Preview options"
              className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                previewSettingsOpen 
                  ? "bg-white/10 text-white border border-white/15" 
                  : "hover:bg-white/5 hover:text-white text-zinc-300"
              }`}
            >
              <Sliders size={12} className="text-[#0D99FF]" />
              <span>Preview options</span>
            </button>

            {/* ── Preview Settings Popover Panel (Exact Match to Figma Make) ── */}
            {previewSettingsOpen && (
              <div 
                className="absolute top-full mt-2 right-0 w-72 bg-white text-zinc-900 border border-zinc-200 rounded-2xl shadow-2xl p-4 z-50 text-xs flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-100 font-sans"
                data-testid="preview-settings-panel"
                role="dialog"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                  <h3 className="font-semibold text-sm text-zinc-900 tracking-tight">Preview settings</h3>
                  <button 
                    onClick={() => {
                      setPreviewSettingsOpen(false);
                      setDeviceDropdownOpen(false);
                      setColorDropdownOpen(false);
                      setViewportDropdownOpen(false);
                    }}
                    className="text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 p-1 rounded-md transition-colors"
                    title="Close"
                    aria-label="Close"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Preview mode segmented tabs: Window vs Device */}
                <div className="grid grid-cols-2 bg-zinc-100 p-1 rounded-xl gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewDeviceType("window");
                      setViewportPreset("fullscreen");
                      setCustomFrameDimensions(0, 0);
                      setDeviceDropdownOpen(false);
                      setColorDropdownOpen(false);
                    }}
                    className={`py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      previewDeviceType === "window" 
                        ? "bg-white text-zinc-900 shadow-sm font-semibold border border-black/5" 
                        : "text-zinc-500 hover:text-zinc-800"
                    }`}
                    title="Window mode"
                  >
                    <Monitor size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewDeviceType("device");
                      const d = DEVICE_PRESETS.find(p => p.name === selectedDeviceName) || DEVICE_PRESETS[4];
                      setCustomFrameDimensions(d.width, d.height);
                      setDeviceDropdownOpen(false);
                      setColorDropdownOpen(false);
                    }}
                    className={`py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      previewDeviceType === "device" 
                        ? "bg-white text-zinc-900 shadow-sm font-semibold border border-black/5" 
                        : "text-zinc-500 hover:text-zinc-800"
                    }`}
                    title="Device mode"
                  >
                    <Smartphone size={14} />
                  </button>
                </div>

                {/* ── Mode 1: Window Options ── */}
                {previewDeviceType === "window" && (
                  <div className="flex flex-col gap-2.5">
                    {/* Viewport Row */}
                    <div className="flex items-center justify-between relative">
                      <span className="text-xs text-zinc-600 font-medium">Viewport</span>
                      <div className="relative w-36">
                        <button
                          type="button"
                          onClick={() => setViewportDropdownOpen(!viewportDropdownOpen)}
                          className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs text-zinc-800 flex items-center justify-between hover:border-zinc-300"
                        >
                          <span className="capitalize truncate">{viewportPreset === "fullscreen" ? "Fullscreen" : viewportPreset}</span>
                          <ChevronDown size={12} className="text-zinc-400 shrink-0" />
                        </button>

                        {viewportDropdownOpen && (
                          <div className="absolute top-full mt-1 right-0 w-44 bg-white border border-zinc-200 rounded-xl shadow-xl p-1 z-50 text-xs flex flex-col gap-0.5">
                            {[
                              { id: "fullscreen", label: "Fullscreen", w: 0, h: 0 },
                              { id: "1024x768", label: "1024 × 768", w: 1024, h: 768 },
                              { id: "1280x800", label: "1280 × 800", w: 1280, h: 800 },
                              { id: "1440x900", label: "1440 × 900", w: 1440, h: 900 },
                              { id: "1920x1080", label: "1920 × 1080", w: 1920, h: 1080 },
                            ].map(item => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  setViewportPreset(item.id as any);
                                  setCustomFrameDimensions(item.w, item.h);
                                  setViewportDropdownOpen(false);
                                }}
                                className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                                  viewportPreset === item.id ? "bg-blue-50 text-blue-600 font-semibold" : "text-zinc-700 hover:bg-zinc-100"
                                }`}
                              >
                                <span>{item.label}</span>
                                {viewportPreset === item.id && <Check size={12} />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Width Row */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-zinc-600 font-medium">Width</span>
                      <div className="flex items-center bg-white border border-zinc-200 rounded-lg px-2.5 py-1 w-36 focus-within:border-blue-500">
                        <span className="text-zinc-400 font-mono text-[11px] pr-2 font-bold">W</span>
                        <input
                          type="number"
                          value={customFrameWidth || ""}
                          placeholder="Auto"
                          onChange={(e) => setCustomFrameDimensions(parseInt(e.target.value) || 0, customFrameHeight)}
                          className="w-full bg-transparent border-none outline-none font-mono text-xs text-zinc-800"
                        />
                      </div>
                    </div>

                    {/* Height Row */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-zinc-600 font-medium">Height</span>
                      <div className="flex items-center bg-white border border-zinc-200 rounded-lg px-2.5 py-1 w-36 focus-within:border-blue-500">
                        <span className="text-zinc-400 font-mono text-[11px] pr-2 font-bold">H</span>
                        <input
                          type="number"
                          value={customFrameHeight || ""}
                          placeholder="Auto"
                          onChange={(e) => setCustomFrameDimensions(customFrameWidth, parseInt(e.target.value) || 0)}
                          className="w-full bg-transparent border-none outline-none font-mono text-xs text-zinc-800"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* ── Mode 2: Device Options (Figma Make Exact Categories & Colors) ── */}
                {previewDeviceType === "device" && (
                  <div className="flex flex-col gap-2.5">
                    {/* Device Preset Row */}
                    <div className="flex items-center justify-between relative">
                      <span className="text-xs text-zinc-600 font-medium">Device</span>
                      <div className="relative w-40">
                        <button
                          type="button"
                          onClick={() => {
                            setDeviceDropdownOpen(!deviceDropdownOpen);
                            setColorDropdownOpen(false);
                          }}
                          className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs text-zinc-800 flex items-center justify-between hover:border-zinc-300"
                        >
                          <span className="truncate">{selectedDeviceName}</span>
                          <ChevronDown size={12} className="text-zinc-400 shrink-0 ml-1" />
                        </button>

                        {deviceDropdownOpen && (
                          <div className="absolute top-full mt-1 right-0 w-52 max-h-72 overflow-y-auto bg-zinc-900 text-zinc-200 border border-white/10 rounded-xl shadow-2xl p-1.5 z-50 text-xs flex flex-col gap-1">
                            {(["Mobile", "Tablet", "Desktop"] as const).map(category => {
                              const items = DEVICE_PRESETS.filter(d => d.category === category);
                              return (
                                <div key={category} className="flex flex-col">
                                  <div className="px-2 py-1 text-[10px] font-semibold text-zinc-400 tracking-wider uppercase">
                                    {category}
                                  </div>
                                  {items.map(p => {
                                    const isSelected = selectedDeviceName === p.name;
                                    return (
                                      <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => {
                                          setSelectedDeviceName(p.name);
                                          setCustomFrameDimensions(p.width, p.height);
                                          setDeviceDropdownOpen(false);
                                          toast.info(`Device preview: ${p.name}`);
                                        }}
                                        className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-colors ${
                                          isSelected ? "bg-white/15 text-white font-semibold" : "text-zinc-300 hover:bg-white/10 hover:text-white"
                                        }`}
                                      >
                                        <span className="truncate">{p.name}</span>
                                        {isSelected && <Check size={12} className="text-[#0D99FF] shrink-0" />}
                                      </button>
                                    );
                                  })}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Color Row */}
                    <div className="flex items-center justify-between relative">
                      <span className="text-xs text-zinc-600 font-medium">Color</span>
                      <div className="relative w-40">
                        <button
                          type="button"
                          onClick={() => {
                            setColorDropdownOpen(!colorDropdownOpen);
                            setDeviceDropdownOpen(false);
                          }}
                          className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs text-zinc-800 flex items-center justify-between hover:border-zinc-300"
                        >
                          <div className="flex items-center gap-1.5">
                            <span 
                              className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                              style={{
                                backgroundColor: deviceBezelColor === "Lavender" ? "#B8A7E8" :
                                                deviceBezelColor === "Space Gray" ? "#4A4D54" :
                                                deviceBezelColor === "Silver" ? "#E3E5E8" : "#1C1F26"
                              }}
                            />
                            <span>{deviceBezelColor}</span>
                          </div>
                          <ChevronDown size={12} className="text-zinc-400 shrink-0" />
                        </button>

                        {colorDropdownOpen && (
                          <div className="absolute top-full mt-1 right-0 w-40 bg-zinc-900 text-zinc-200 border border-white/10 rounded-xl shadow-2xl p-1 z-50 text-xs flex flex-col gap-0.5">
                            {(["Lavender", "Space Gray", "Silver", "Midnight"] as const).map(color => (
                              <button
                                key={color}
                                type="button"
                                onClick={() => {
                                  setDeviceBezelColor(color);
                                  setColorDropdownOpen(false);
                                  toast.info(`Device color: ${color}`);
                                }}
                                className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                                  deviceBezelColor === color ? "bg-white/15 text-white font-semibold" : "text-zinc-300 hover:bg-white/10"
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <span 
                                    className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                                    style={{
                                      backgroundColor: color === "Lavender" ? "#B8A7E8" :
                                                      color === "Space Gray" ? "#4A4D54" :
                                                      color === "Silver" ? "#E3E5E8" : "#1C1F26"
                                    }}
                                  />
                                  <span>{color}</span>
                                </div>
                                {deviceBezelColor === color && <Check size={12} className="text-[#0D99FF]" />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Canvas Background Row */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-zinc-600 font-medium">Background</span>
                      <div className="flex items-center gap-1.5 w-40">
                        <div 
                          className="w-6 h-6 rounded-md border border-zinc-300 shadow-xs shrink-0 cursor-pointer"
                          style={{ backgroundColor: canvasBackgroundColor.startsWith("#") ? canvasBackgroundColor : `#${canvasBackgroundColor}` }}
                          title="Background swatch"
                        />
                        <div className="flex items-center bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-1 flex-1 focus-within:border-blue-500">
                          <input
                            type="text"
                            value={canvasBackgroundColor.replace("#", "")}
                            onChange={(e) => {
                              const val = e.target.value.trim();
                              setCanvasBackgroundColor(val.startsWith("#") ? val : `#${val}`);
                            }}
                            placeholder="F5F5F5"
                            className="w-full bg-transparent border-none outline-none font-mono text-xs text-zinc-800 uppercase"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Show comments tool button */}
          <div data-testid="make-comments-tool-cell">
            <button
              onClick={() => {
                setCommentsOpen(true);
                toast.info("Comments mode: Click any element to add feedback note");
              }}
              data-tooltip="Show comments"
              className="px-2.5 py-1 rounded-lg hover:bg-white/5 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 text-zinc-300 text-xs"
            >
              <MessageSquare size={12} />
              <span>Show comments</span>
            </button>
          </div>

          {/* Edit / Inspect Mode Button */}
          <button
            onClick={() => {
              const next = !isInspectEnabled;
              setIsInspectEnabled(next);
              toast.info(next ? "Inspect mode enabled: Click any element to inspect" : "Inspect mode disabled");
            }}
            data-tooltip="Edit"
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              isInspectEnabled
                ? "bg-[#0D99FF] text-white shadow-xs"
                : "bg-white/10 hover:bg-white/20 text-zinc-200"
            }`}
          >
            <MousePointerClick size={12} />
            <span>Edit</span>
          </button>
        </div>
      </div>
    </div>
  );
}
