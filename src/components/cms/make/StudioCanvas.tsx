import React, { useRef, useState, useEffect } from 'react';
import { useMakeStore, DEVICE_PRESETS } from '@/store/makeStore';
import { FigmaElement } from './types';
import { 
  Sparkles, Sliders, X, FileJson, Save, RefreshCw, 
  Search, Check, AlertCircle, FileCode, Undo2,
  Copy, PenLine, Pencil, MousePointerClick
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import { toast } from 'sonner';

interface StudioCanvasProps {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  selectedFigmaElement: FigmaElement | null;
  isCodeView?: boolean;
  rawCode?: string;
  setRawCode?: (code: string) => void;
  handleSaveCode?: () => void;
  onReloadPreview?: () => void;
}

const DEFAULT_FILES = [
  { name: "projects.json", path: "content/projects.json", category: "Portfolio" },
  { name: "profile.json", path: "content/profile.json", category: "Bio & Links" },
  { name: "skills.json", path: "content/skills.json", category: "Skills" },
  { name: "experience.json", path: "content/experience.json", category: "Experience" },
  { name: "tokens.json", path: "content/tokens.json", category: "Theme & Design" },
  { name: "chatbot.json", path: "content/chatbot.json", category: "AI Assistant" },
  { name: "queries.json", path: "content/queries.json", category: "Search & Queries" }
];

export function StudioCanvas({
  iframeRef,
  selectedFigmaElement,
  onReloadPreview
}: StudioCanvasProps) {
  const {
    activeCanvasTab,
    selectedFileKey,
    setSelectedFileKey,
    previewMode,
    previewDeviceType,
    customFrameWidth,
    customFrameHeight,
    viewportPreset,
    zoom,
    autoFitZoom,
    selectedNodeId,
    setSelectedNodeId,
    setRightOpen,
    setInspectTab,
    setPromptText,
    isInspectEnabled,
    selectedDeviceName,
    deviceBezelColor,
    canvasBackgroundColor,
    editSubTool,
    setEditSubTool
  } = useMakeStore();

  const containerRef = useRef<HTMLDivElement>(null);
  const [autoScaleFactor, setAutoScaleFactor] = useState<number>(1);

  // Files tab state
  const [fileList, setFileList] = useState<Array<{ name: string; path: string; size?: number; updatedAt?: number }>>(DEFAULT_FILES);
  const [fileSearch, setFileSearch] = useState("");
  const [fileContent, setFileContent] = useState<string>("");
  const [originalContent, setOriginalContent] = useState<string>("");
  const [fileSha, setFileSha] = useState<string>("");
  const [loadingFile, setLoadingFile] = useState(false);
  const [savingFile, setSavingFile] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Device Presets and target dimensions
  const activeDevice = DEVICE_PRESETS.find(d => d.name === selectedDeviceName) || DEVICE_PRESETS[4];
  const isCustomSize = customFrameWidth > 0 && customFrameHeight > 0;
  const isFullscreen = viewportPreset === "fullscreen" && !isCustomSize;

  const frameWidth = isCustomSize 
    ? customFrameWidth 
    : previewDeviceType === "device"
      ? activeDevice.width
      : previewMode === "desktop" ? 1440 
      : previewMode === "tablet" ? 768 
      : previewMode === "mobile" ? 390 
      : 1280;

  const frameHeight = isCustomSize 
    ? customFrameHeight 
    : previewDeviceType === "device"
      ? activeDevice.height
      : previewMode === "mobile" ? 844 
      : previewMode === "tablet" ? 1024 
      : 900;

  const deviceBorderRadius = activeDevice.borderRadius || 48;
  const bezelBorderColor = 
    deviceBezelColor === "Lavender" ? "#9D8CD7" :
    deviceBezelColor === "Space Gray" ? "#2B2C30" :
    deviceBezelColor === "Silver" ? "#D8DCE3" : "#1A1D24";

  useEffect(() => {
    if (!containerRef.current || activeCanvasTab === "files" || isFullscreen) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: containerW, height: containerH } = entry.contentRect;
        if (containerW > 0 && containerH > 0) {
          const availableW = containerW - 48;
          const availableH = containerH - 48;
          const scaleW = availableW / frameWidth;
          const scaleH = availableH / frameHeight;
          const scale = Math.min(scaleW, scaleH, 1.0);
          setAutoScaleFactor(Math.max(scale, 0.35));
        }
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [frameWidth, frameHeight, previewMode, activeCanvasTab, isFullscreen]);

  const effectiveZoomScale = isFullscreen ? 1 : autoFitZoom ? autoScaleFactor : zoom / 100;

  // Load file content when selectedFileKey changes
  useEffect(() => {
    if (activeCanvasTab !== "files") return;
    loadFile(selectedFileKey);
  }, [selectedFileKey, activeCanvasTab]);

  async function loadFile(filename: string) {
    setLoadingFile(true);
    try {
      const res = await fetch(`/api/files?file=${encodeURIComponent(filename)}`);
      if (!res.ok) throw new Error("Failed to load file");
      const data = await res.json();
      setFileContent(data.content);
      setOriginalContent(data.content);
      setFileSha(data.sha || "");
    } catch (err: any) {
      toast.error(`Error loading ${filename}: ${err.message}`);
    } finally {
      setLoadingFile(false);
    }
  }

  async function handleSaveCurrentFile() {
    try {
      // Validate JSON syntax first
      JSON.parse(fileContent);
    } catch (e: any) {
      toast.error(`JSON Syntax Error: ${e.message}`);
      return;
    }

    setSavingFile(true);
    try {
      const res = await fetch("/api/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file: selectedFileKey,
          content: fileContent,
          sha: fileSha,
          message: `cms: update ${selectedFileKey} via Make Studio`
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to save");
      }

      const resData = await res.json();
      if (resData.sha) setFileSha(resData.sha);
      setOriginalContent(fileContent);
      setSaveSuccess(true);
      toast.success(`Saved ${selectedFileKey} successfully`);
      setTimeout(() => setSaveSuccess(false), 2000);

      // Trigger preview reload
      if (onReloadPreview) onReloadPreview();
      if (iframeRef.current) {
        iframeRef.current.src = iframeRef.current.src;
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to save file");
    } finally {
      setSavingFile(false);
    }
  }

  const isDirty = fileContent !== originalContent;
  const filteredFiles = fileList.filter((f) =>
    f.name.toLowerCase().includes(fileSearch.toLowerCase())
  );

  return (
    <main className="flex-1 bg-[#141414] relative overflow-hidden flex flex-col items-center justify-center select-none w-full h-full">
      {/* Background Dot Grid for Figma Canvas Feel */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20" 
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "20px 20px"
        }}
      />

      {/* Mode A: Files Tab (Figma Make Files Workspace) */}
      {activeCanvasTab === "files" ? (
        <div className="w-full h-full flex z-10 overflow-hidden bg-[#181818]">
          {/* Files Sidebar Tree */}
          <div className="w-64 bg-[#1E1E1E] border-r border-white/[0.08] flex flex-col shrink-0">
            {/* Search header */}
            <div className="p-3 border-b border-white/[0.08]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                  <FileCode size={14} className="text-[#0D99FF]" />
                  Content Files
                </span>
                <button
                  onClick={() => loadFile(selectedFileKey)}
                  className="p-1 text-zinc-400 hover:text-white rounded hover:bg-white/10 transition-colors"
                  title="Refresh files"
                >
                  <RefreshCw size={12} className={loadingFile ? "animate-spin" : ""} />
                </button>
              </div>
              <div className="h-7 bg-[#141414] border border-white/[0.08] rounded-md px-2 flex items-center gap-1.5 text-xs">
                <Search size={11} className="text-zinc-500" />
                <input
                  type="text"
                  placeholder="Filter files..."
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  className="bg-transparent border-none outline-none text-[11px] text-zinc-200 placeholder-zinc-500 w-full"
                />
              </div>
            </div>

            {/* List of JSON Content Files */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredFiles.map((file) => {
                const active = selectedFileKey === file.name;
                return (
                  <button
                    key={file.name}
                    onClick={() => setSelectedFileKey(file.name)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between text-xs transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0D99FF]/20 text-[#0D99FF] font-medium border border-[#0D99FF]/30"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileJson size={14} className={active ? "text-[#0D99FF]" : "text-amber-400"} />
                      <span className="truncate font-mono text-[11px]">{file.name}</span>
                    </div>
                    {isDirty && active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" title="Unsaved changes" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Footer info */}
            <div className="p-3 border-t border-white/[0.08] text-[10px] text-zinc-500 font-mono">
              Directory: PORTFOLIO/content
            </div>
          </div>

          {/* Monaco Editor Center View */}
          <div className="flex-1 flex flex-col overflow-hidden bg-[#141414]">
            {/* Editor Action Bar */}
            <div className="h-10 px-4 bg-[#1E1E1E] border-b border-white/[0.08] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-zinc-300 font-medium">
                  content/{selectedFileKey}
                </span>
                {isDirty && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Modified
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isDirty && (
                  <button
                    onClick={() => setFileContent(originalContent)}
                    className="px-2.5 py-1 text-xs text-zinc-400 hover:text-white rounded hover:bg-white/10 flex items-center gap-1 cursor-pointer transition-colors"
                    title="Discard changes"
                  >
                    <Undo2 size={12} />
                    <span>Discard</span>
                  </button>
                )}

                <button
                  onClick={handleSaveCurrentFile}
                  disabled={savingFile || !isDirty}
                  className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    saveSuccess
                      ? "bg-emerald-600 text-white"
                      : isDirty
                      ? "bg-[#0D99FF] hover:bg-[#0080FF] text-white shadow-md shadow-[#0D99FF]/20"
                      : "bg-[#282828] text-zinc-500 cursor-not-allowed border border-white/5"
                  }`}
                >
                  {saveSuccess ? (
                    <>
                      <Check size={12} />
                      <span>Saved!</span>
                    </>
                  ) : (
                    <>
                      <Save size={12} />
                      <span>{savingFile ? "Saving..." : "Save Changes"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Monaco Code Editor */}
            <div className="flex-1 overflow-hidden relative">
              {loadingFile ? (
                <div className="w-full h-full flex items-center justify-center text-xs text-zinc-400 gap-2">
                  <RefreshCw size={14} className="animate-spin text-[#0D99FF]" />
                  <span>Loading {selectedFileKey}...</span>
                </div>
              ) : (
                <Editor
                  height="100%"
                  defaultLanguage="json"
                  theme="vs-dark"
                  value={fileContent}
                  onChange={(val) => setFileContent(val || "")}
                  options={{
                    minimap: { enabled: true },
                    fontSize: 12,
                    wordWrap: "on",
                    scrollBeyondLastLine: false,
                    lineNumbers: "on",
                    folding: true,
                    tabSize: 2,
                    fontFamily: "JetBrains Mono, Menlo, monospace"
                  }}
                />
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Mode B: Browser Live Canvas Mode */
        <div
          ref={containerRef}
          onClick={() => {
            setSelectedNodeId(null);
            iframeRef.current?.contentWindow?.postMessage({ type: "FIGMA_DESELECT" }, "*");
          }}
          style={{ backgroundColor: canvasBackgroundColor || "#0E0E10" }}
          className="w-full h-full flex flex-col items-center justify-center overflow-hidden relative z-10 transition-colors duration-200"
        >
          {/* Dimension readout pill when not fullscreen */}
          {!isFullscreen && (
            <div className="absolute top-3 left-4 px-2 py-0.5 rounded-md bg-black/60 border border-white/10 text-[10px] font-mono text-zinc-300 z-20 pointer-events-none select-none backdrop-blur-xs">
              {frameWidth} × {frameHeight} px {previewDeviceType === "device" ? `(${selectedDeviceName})` : ""} {effectiveZoomScale < 1 ? `(${Math.round(effectiveZoomScale * 100)}%)` : ""}
            </div>
          )}

          {/* Scalable Frame Box */}
          <div
            style={{
              width: isFullscreen ? "100%" : `${frameWidth}px`,
              height: isFullscreen ? "100%" : `${frameHeight}px`,
              transform: isFullscreen ? "none" : `scale(${effectiveZoomScale})`,
              transformOrigin: "center center",
              borderRadius: isFullscreen ? 0 : previewDeviceType === "device" ? `${deviceBorderRadius}px` : "12px",
              border: isFullscreen ? "none" : previewDeviceType === "device" ? `10px solid ${bezelBorderColor}` : "1px solid rgba(255,255,255,0.15)",
              boxShadow: isFullscreen ? "none" : previewDeviceType === "device" ? "0 25px 60px -15px rgba(0,0,0,0.35), inset 0 0 0 2px rgba(255,255,255,0.2)" : "0 20px 50px rgba(0,0,0,0.5)",
              transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), width 0.2s ease, height 0.2s ease, border-color 0.2s ease"
            }}
            className="overflow-hidden relative flex flex-col bg-black shrink-0"
          >
            {/* Dynamic Island pill for device preview */}
            {!isFullscreen && previewDeviceType === "device" && activeDevice.hasNotch !== false && (
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-24 h-4 bg-black rounded-full z-30 flex items-center justify-center border border-white/10 pointer-events-none">
                <div className="w-2 h-2 rounded-full bg-zinc-800 ml-auto mr-2.5" />
              </div>
            )}

            {/* Portfolio Live Pre-render iframe */}
            <iframe
              ref={iframeRef}
              src="http://localhost:4321"
              title="Portfolio Live Canvas Preview"
              className="w-full h-full border-none bg-black"
            />

            {/* Active Element Selection Box Overlay with Figma Corner Handles */}
            {isInspectEnabled && selectedFigmaElement && selectedNodeId && (
              <div
                style={{
                  position: "absolute",
                  top: selectedFigmaElement.rect.top,
                  left: selectedFigmaElement.rect.left,
                  width: selectedFigmaElement.rect.width,
                  height: selectedFigmaElement.rect.height,
                  border: "2px solid #0D99FF",
                  borderRadius: "3px",
                  pointerEvents: "none",
                  boxShadow: "0 0 0 1px rgba(13, 153, 255, 0.4), 0 0 20px rgba(13, 153, 255, 0.25)",
                  zIndex: 20
                }}
              >
                {/* 4 Corner Anchor Handles */}
                <div className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-[#0D99FF] rounded-xs shadow-xs" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-[#0D99FF] rounded-xs shadow-xs" />
                <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-[#0D99FF] rounded-xs shadow-xs" />
                <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border border-[#0D99FF] rounded-xs shadow-xs" />

                {/* Node Tag Badge */}
                <div className="absolute -top-6.5 left-0 bg-[#0D99FF] text-white font-mono text-[10px] px-2 py-0.5 rounded font-semibold whitespace-nowrap flex items-center gap-1 shadow-sm">
                  <span>❖ {selectedFigmaElement.tagName}</span>
                  {selectedFigmaElement.nodeId && (
                    <span className="opacity-75">#{selectedFigmaElement.nodeId}</span>
                  )}
                </div>

                {/* Quick Action Floating Mini-Toolbar */}
                <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 bg-[#1E1E1E] border border-white/20 rounded-lg shadow-2xl px-2 py-1 flex items-center gap-1.5 pointer-events-auto text-[11px] whitespace-nowrap z-30">
                  <button
                    onClick={() => {
                      if (selectedFigmaElement?.nodeId) {
                        setPromptText(`Update ${selectedFigmaElement.nodeId}: `);
                      }
                    }}
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-white/10 text-purple-300 font-semibold cursor-pointer"
                    title="Ask AI about this element"
                  >
                    <Sparkles size={11} className="text-purple-400" />
                    <span>Ask AI</span>
                  </button>
                  <div className="w-px h-3 bg-white/15" />
                  <button
                    onClick={() => {
                      setRightOpen(true);
                      setInspectTab("properties");
                    }}
                    className="flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-white/10 text-zinc-300 cursor-pointer"
                    title="Inspect styles & CMS values"
                  >
                    <Sliders size={11} className="text-[#0D99FF]" />
                    <span>Inspect</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedNodeId(null);
                      iframeRef.current?.contentWindow?.postMessage({ type: "FIGMA_DESELECT" }, "*");
                    }}
                    className="p-1 rounded hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 cursor-pointer"
                    title="Deselect"
                  >
                    <X size={11} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Floating Edit Mode Action Toolbar (Figma Make Exact: Select, Copy, Annotate, Draw) */}
          {isInspectEnabled && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#1E1E22] border border-white/10 rounded-full shadow-2xl p-1 flex items-center gap-1 text-xs animate-in fade-in slide-in-from-bottom-2 duration-150">
              <button
                type="button"
                onClick={() => setEditSubTool("select")}
                className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium transition-all cursor-pointer ${
                  editSubTool === "select" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-white"
                }`}
              >
                <MousePointerClick size={13} />
                <span>Select</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditSubTool("copy");
                  toast.info("Copy design: Click an element to copy styles & JSX");
                }}
                className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium transition-all cursor-pointer ${
                  editSubTool === "copy" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-white"
                }`}
              >
                <Copy size={13} />
                <span>Copy designs</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditSubTool("annotate");
                  toast.info("Annotate: Click an element to add prompt annotation for AI");
                }}
                className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium transition-all cursor-pointer ${
                  editSubTool === "annotate" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-white"
                }`}
              >
                <PenLine size={13} />
                <span>Annotate for agent</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditSubTool("draw");
                  toast.info("Draw mode: Click & drag to box a region on the canvas");
                }}
                className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium transition-all cursor-pointer ${
                  editSubTool === "draw" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-white"
                }`}
              >
                <Pencil size={13} />
                <span>Draw</span>
              </button>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
