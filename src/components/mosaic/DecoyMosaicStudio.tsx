"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildSampleImage,
  clamp,
  renderRedactedCanvas,
  type MaskRegion,
  type RedactMode,
} from "@/lib/decoy-mosaic";

type InteractionState =
  | {
      kind: "draw";
      startX: number;
      startY: number;
      currX: number;
      currY: number;
    }
  | {
      kind: "move";
      regionId: string;
      offsetX: number;
      offsetY: number;
    }
  | {
      kind: "resize";
      regionId: string;
      originX: number;
      originY: number;
    };

interface LoadedSource {
  element: HTMLImageElement | HTMLCanvasElement;
  width: number;
  height: number;
  name: string;
  isSample?: boolean;
}

const QUICK_PRESETS = [
  "算了7分钟就这？",
  "别算了，这是假的",
  "Nice try, GPT-6.3",
  "100块别想了",
  "V我50告诉你真的",
  "你显卡冒烟了吗",
] as const;

let idCounter = 1;
function nextMaskId(): string {
  idCounter += 1;
  return `mask-${Date.now()}-${idCounter}`;
}

/* ── Crisp 1.35px Geometric Icons matching zuozizhen.com's Hairline style ── */

function IconGrid({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="2.2" y="2.2" width="4.5" height="4.5" rx="1" />
      <rect
        x="9.3"
        y="2.2"
        width="4.5"
        height="4.5"
        rx="1"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <rect
        x="2.2"
        y="9.3"
        width="4.5"
        height="4.5"
        rx="1"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <rect x="9.3" y="9.3" width="4.5" height="4.5" rx="1" />
    </svg>
  );
}

function IconScanEye({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M1.8 8C3.2 5.1 5.4 3.8 8 3.8C10.6 3.8 12.8 5.1 14.2 8C12.8 10.9 10.6 12.2 8 12.2C5.4 12.2 3.2 10.9 1.8 8Z" />
      <circle cx="8" cy="8" r="2" />
    </svg>
  );
}

function IconUpload({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M8 10.5V2.8" />
      <path d="M5 5.6L8 2.6L11 5.6" />
      <path d="M2.6 10.8V12.2C2.6 12.9 3.1 13.4 3.8 13.4H12.2C12.9 13.4 13.4 12.9 13.4 12.2V10.8" />
    </svg>
  );
}

function IconUndo({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M5.5 4.2L2.5 7L5.5 9.8" />
      <path d="M2.8 7H9.6C11.8 7 13.4 8.5 13.4 10.5C13.4 12 12.4 13 10.8 13H8.5" />
    </svg>
  );
}

function IconTextBait({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M3 4V3H13V4" />
      <path d="M8 3V13" />
      <path d="M6 13H10" />
    </svg>
  );
}

function IconDiceNoise({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="2.4" y="2.4" width="11.2" height="11.2" rx="2.2" />
      <circle cx="5.8" cy="5.8" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="10.2" cy="5.8" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="8" cy="8" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="5.8" cy="10.2" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="10.2" cy="10.2" r="0.85" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconSolidBlock({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect x="2.5" y="4" width="11" height="8" rx="1.8" fill="currentColor" />
    </svg>
  );
}

function IconCopy({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="5.4" y="5.4" width="8" height="8" rx="1.6" />
      <path d="M10.6 5.4V3.8C10.6 3.1 10.1 2.6 9.4 2.6H3.8C3.1 2.6 2.6 3.1 2.6 3.8V9.4C2.6 10.1 3.1 10.6 3.8 10.6H5.4" />
    </svg>
  );
}

function IconDownload({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M8 2.6V10.4" />
      <path d="M5 7.6L8 10.6L11 7.6" />
      <path d="M2.6 11.4V12.4C2.6 13 3.1 13.4 3.8 13.4H12.2C12.9 13.4 13.4 13 13.4 12.4V11.4" />
    </svg>
  );
}

function IconShield({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M8 2L13 4V7.8C13 10.8 10.9 13.1 8 14C5.1 13.1 3 10.8 3 7.8V4L8 2Z" />
      <path d="M5.9 8.1L7.3 9.5L10.3 6.5" />
    </svg>
  );
}

const MODE_OPTIONS: Array<{
  value: RedactMode;
  label: string;
  icon: (props: { className?: string }) => React.JSX.Element;
}> = [
  { value: "decoy-text", label: "假字", icon: IconTextBait },
  { value: "random-noise", label: "随机", icon: IconDiceNoise },
  { value: "solid", label: "涂黑", icon: IconSolidBlock },
];

export function DecoyMosaicStudio() {
  const [source, setSource] = useState<LoadedSource | null>(null);
  const [regions, setRegions] = useState<MaskRegion[]>([]);
  const [history, setHistory] = useState<MaskRegion[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [defaultMode, setDefaultMode] = useState<RedactMode>("decoy-text");
  const [defaultText, setDefaultText] = useState<string>(QUICK_PRESETS[0]);
  const [defaultBlockSize, setDefaultBlockSize] = useState<number>(5);

  const [viewMode, setViewMode] = useState<"final" | "xray">("final");
  const [peekingOriginal, setPeekingOriginal] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [interaction, setInteraction] = useState<InteractionState | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadSample = useCallback(() => {
    const sample = buildSampleImage();
    setSource({
      element: sample.canvas,
      width: sample.canvas.width,
      height: sample.canvas.height,
      name: sample.label,
      isSample: true,
    });
    setRegions(sample.defaultMasks);
    setHistory([]);
    setSelectedId(sample.defaultMasks[0]?.id ?? null);
    setViewMode("final");
    setPeekingOriginal(false);
  }, []);

  useEffect(() => {
    loadSample();
  }, [loadSample]);

  const loadImageFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        showToast("请选择 PNG / JPG / WebP 图片");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === "string" ? reader.result : null;
        if (!dataUrl) return;
        const img = new Image();
        img.onload = () => {
          setSource({
            element: img,
            width: img.naturalWidth,
            height: img.naturalHeight,
            name: file.name || "screenshot.png",
          });
          setRegions([]);
          setHistory([]);
          setSelectedId(null);
          setViewMode("final");
          setPeekingOriginal(false);
          showToast("图已载入！框住想藏的地方，留句假话给 AI");
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    [showToast],
  );

  // Global Cmd+V / Ctrl+V screenshot paste
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            loadImageFile(file);
            return;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [loadImageFile]);

  const pushHistory = useCallback((prev: MaskRegion[]) => {
    setHistory((h) => [...h.slice(-24), prev]);
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((prevHistory) => {
      if (prevHistory.length === 0) return prevHistory;
      const last = prevHistory[prevHistory.length - 1] ?? [];
      setRegions(last);
      setSelectedId(last[last.length - 1]?.id ?? null);
      return prevHistory.slice(0, -1);
    });
  }, []);

  const removeRegion = useCallback(
    (id: string) => {
      setRegions((prev) => {
        pushHistory(prev);
        const next = prev.filter((r) => r.id !== id);
        setSelectedId((curr) => (curr === id ? (next[next.length - 1]?.id ?? null) : curr));
        return next;
      });
    },
    [pushHistory],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !isEditingInput) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if ((e.key === "Backspace" || e.key === "Delete") && !isEditingInput && selectedId) {
        e.preventDefault();
        removeRegion(selectedId);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, removeRegion, selectedId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !source) return;
    renderRedactedCanvas(source.element, canvas, regions, {
      viewMode: peekingOriginal ? "original" : viewMode,
      stampBadge: false,
    });
  }, [source, regions, viewMode, peekingOriginal]);

  const selectedRegion = regions.find((r) => r.id === selectedId) ?? null;
  const activeMode = selectedRegion?.mode ?? defaultMode;
  const activeText = selectedRegion?.decoyText ?? defaultText;
  const activeBlockSize = selectedRegion?.blockSize ?? defaultBlockSize;

  const updateActiveRegion = useCallback(
    (patch: Partial<MaskRegion>, recordHistory = false) => {
      if (patch.mode) setDefaultMode(patch.mode);
      if (patch.decoyText !== undefined) setDefaultText(patch.decoyText);
      if (patch.blockSize !== undefined) setDefaultBlockSize(patch.blockSize);

      if (!selectedId) return;
      setRegions((prev) => {
        if (recordHistory) pushHistory(prev);
        return prev.map((r) => (r.id === selectedId ? { ...r, ...patch } : r));
      });
    },
    [selectedId, pushHistory],
  );

  const getCanvasPoint = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || !source) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const scaleX = source.width / Math.max(1, rect.width);
      const scaleY = source.height / Math.max(1, rect.height);
      return {
        x: clamp((e.clientX - rect.left) * scaleX, 0, source.width),
        y: clamp((e.clientY - rect.top) * scaleY, 0, source.height),
      };
    },
    [source],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!source || peekingOriginal) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);

    const pt = getCanvasPoint(e);
    const rect = canvas.getBoundingClientRect();
    const handleRadius = (16 * source.width) / Math.max(1, rect.width);

    if (selectedRegion) {
      const hx = selectedRegion.x + selectedRegion.w;
      const hy = selectedRegion.y + selectedRegion.h;
      if (Math.hypot(pt.x - hx, pt.y - hy) <= handleRadius) {
        pushHistory(regions);
        setInteraction({
          kind: "resize",
          regionId: selectedRegion.id,
          originX: selectedRegion.x,
          originY: selectedRegion.y,
        });
        return;
      }
    }

    for (let i = regions.length - 1; i >= 0; i--) {
      const r = regions[i];
      if (!r) continue;
      if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
        setSelectedId(r.id);
        pushHistory(regions);
        setInteraction({
          kind: "move",
          regionId: r.id,
          offsetX: pt.x - r.x,
          offsetY: pt.y - r.y,
        });
        return;
      }
    }

    setSelectedId(null);
    setInteraction({
      kind: "draw",
      startX: pt.x,
      startY: pt.y,
      currX: pt.x,
      currY: pt.y,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interaction || !source) return;
    const pt = getCanvasPoint(e);

    if (interaction.kind === "draw") {
      setInteraction({ ...interaction, currX: pt.x, currY: pt.y });
      return;
    }

    if (interaction.kind === "move") {
      setRegions((prev) =>
        prev.map((r) => {
          if (r.id !== interaction.regionId) return r;
          return {
            ...r,
            x: clamp(pt.x - interaction.offsetX, 0, source.width - r.w),
            y: clamp(pt.y - interaction.offsetY, 0, source.height - r.h),
          };
        }),
      );
      return;
    }

    if (interaction.kind === "resize") {
      setRegions((prev) =>
        prev.map((r) => {
          if (r.id !== interaction.regionId) return r;
          return {
            ...r,
            w: clamp(pt.x - interaction.originX, 24, source.width - interaction.originX),
            h: clamp(pt.y - interaction.originY, 18, source.height - interaction.originY),
          };
        }),
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interaction) return;
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }

    if (interaction.kind === "draw") {
      const x = Math.min(interaction.startX, interaction.currX);
      const y = Math.min(interaction.startY, interaction.currY);
      const w = Math.abs(interaction.currX - interaction.startX);
      const h = Math.abs(interaction.currY - interaction.startY);

      if (w >= 18 && h >= 14) {
        const newMask: MaskRegion = {
          id: nextMaskId(),
          x,
          y,
          w,
          h,
          mode: defaultMode,
          decoyText: defaultText,
          blockSize: defaultBlockSize,
          colorScheme: "auto",
          seed: Math.floor(Math.random() * 1_000_000_000),
        };
        setRegions((prev) => {
          pushHistory(prev);
          return [...prev, newMask];
        });
        setSelectedId(newMask.id);
      }
    }

    setInteraction(null);
  };

  const exportFlatBlob = useCallback(async (): Promise<Blob | null> => {
    if (!source) return null;
    const offscreen = document.createElement("canvas");
    renderRedactedCanvas(source.element, offscreen, regions, {
      viewMode: "final",
      stampBadge: false,
    });
    return new Promise((resolve) => {
      offscreen.toBlob((blob) => resolve(blob), "image/png");
    });
  }, [source, regions]);

  const handleDownload = async () => {
    const blob = await exportFlatBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const base = (source?.name || "decoy-mosaic").replace(/\.[^.]+$/, "");
    a.href = url;
    a.download = `${base}-decoy.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("已下载无痕 PNG，原图文字已被物理超度");
  };

  const handleCopyImage = async () => {
    const blob = await exportFlatBlob();
    if (!blob) return;
    try {
      if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
        showToast("当前浏览器不支持直接复制，请点下载 PNG");
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      showToast("已复制！去 X / 微信直接 ⌘V 钓鱼吧");
    } catch {
      showToast("复制失败，请点下载 PNG");
    }
  };

  const drawPreviewBox =
    interaction?.kind === "draw" && source
      ? {
          leftPct: (Math.min(interaction.startX, interaction.currX) / source.width) * 100,
          topPct: (Math.min(interaction.startY, interaction.currY) / source.height) * 100,
          widthPct: (Math.abs(interaction.currX - interaction.startX) / source.width) * 100,
          heightPct: (Math.abs(interaction.currY - interaction.startY) / source.height) * 100,
        }
      : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_288px] lg:items-start">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) loadImageFile(file);
          e.target.value = "";
        }}
      />

      {/* Left: Generous Tall Canvas Stage (great for vertical phone screenshots) */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFile(true);
        }}
        onDragLeave={() => setIsDraggingFile(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFile(false);
          const file = e.dataTransfer.files?.[0];
          if (file) loadImageFile(file);
        }}
        className={`flex flex-col overflow-hidden rounded-[10px] border transition-colors ${
          isDraggingFile
            ? "border-[var(--m-accent)] bg-[var(--m-surface)]"
            : "border-[var(--m-border)] bg-[var(--m-surface)]/50"
        }`}
      >
        {/* Top Toolbar with Icons */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--m-border)] bg-[var(--m-bg)]/80 px-3.5 py-2.5">
          <div className="inline-flex items-center rounded-[7px] border border-[var(--m-border)] bg-[var(--m-surface)] p-0.5 text-[12px]">
            <button
              type="button"
              onClick={() => setViewMode("final")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 py-1 transition-colors ${
                viewMode === "final"
                  ? "bg-[var(--m-bg)] font-medium text-[var(--m-fg)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                  : "text-[var(--m-fg-3)] hover:text-[var(--m-fg)]"
              }`}
            >
              <IconGrid className="h-3.5 w-3.5" />
              <span>马赛克成品</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("xray")}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 py-1 transition-colors ${
                viewMode === "xray"
                  ? "bg-[var(--m-accent)] font-medium text-white"
                  : "text-[var(--m-fg-3)] hover:text-[var(--m-fg)]"
              }`}
            >
              <IconScanEye className="h-3.5 w-3.5" />
              <span>AI 破解后会看到啥</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[12px]">
            <button
              type="button"
              onPointerDown={() => setPeekingOriginal(true)}
              onPointerUp={() => setPeekingOriginal(false)}
              onPointerLeave={() => setPeekingOriginal(false)}
              onPointerCancel={() => setPeekingOriginal(false)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--m-border)] bg-[var(--m-bg)] px-2.5 py-1 text-[var(--m-fg-2)] transition-colors select-none hover:text-[var(--m-fg)]"
            >
              <IconScanEye className="h-3.5 w-3.5 opacity-75" />
              <span>按住偷看原图</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--m-border)] bg-[var(--m-bg)] px-2.5 py-1 text-[var(--m-fg)] transition-colors hover:border-[var(--m-fg-4)]"
            >
              <IconUpload className="h-3.5 w-3.5" />
              <span>换你的图</span>
            </button>
            {history.length > 0 ? (
              <button
                type="button"
                onClick={handleUndo}
                title="撤销 (⌘Z)"
                aria-label="撤销"
                className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--m-border)] bg-[var(--m-bg)] px-2 py-1 text-[var(--m-fg-2)] transition-colors hover:text-[var(--m-fg)]"
              >
                <IconUndo className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Subtle X-Ray Notice */}
        {viewMode === "xray" && !peekingOriginal ? (
          <div className="flex items-center justify-between gap-3 border-b border-[var(--m-border)] bg-[var(--m-accent)]/8 px-3.5 py-2 text-[12px] text-[var(--m-fg)]">
            <span>
              <strong>剧透视角：</strong>
              真内容已被彻底抹掉。不管谁拿 GPT-6.3 算多久，最后解出来的都只有这行——
            </span>
            <button
              type="button"
              onClick={() => setViewMode("final")}
              className="shrink-0 cursor-pointer font-medium text-[var(--m-accent)] underline underline-offset-4"
            >
              藏回马赛克
            </button>
          </div>
        ) : null}

        {/* Tall Interactive Canvas Viewport */}
        <div className="relative flex min-h-[440px] flex-1 items-center justify-center p-4 sm:min-h-[560px] sm:p-6">
          {source ? (
            <div className="relative inline-block max-w-full leading-none shadow-[0_10px_32px_rgba(0,0,0,0.09)]">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="block max-h-[75vh] max-w-full cursor-crosshair touch-none rounded-[6px] border border-[var(--m-border)]"
                style={{ height: "auto", width: "auto" }}
              />

              {/* Lightweight Selection Overlay with Inline Delete × */}
              {!peekingOriginal ? (
                <div className="pointer-events-none absolute inset-0 rounded-[6px]">
                  {regions.map((r) => {
                    const isSelected = r.id === selectedId;
                    return (
                      <div
                        key={r.id}
                        style={{
                          left: `${(r.x / source.width) * 100}%`,
                          top: `${(r.y / source.height) * 100}%`,
                          width: `${(r.w / source.width) * 100}%`,
                          height: `${(r.h / source.height) * 100}%`,
                        }}
                        className={`absolute transition-colors ${
                          isSelected
                            ? "border-[1.5px] border-[var(--m-accent)]"
                            : "border border-dashed border-[var(--m-fg)]/20"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <button
                              type="button"
                              aria-label="删除此打码框"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={() => removeRegion(r.id)}
                              className="pointer-events-auto absolute -top-2.5 -right-2.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[var(--m-accent)] text-[11px] leading-none text-white shadow-sm transition-transform hover:scale-110"
                            >
                              ×
                            </button>
                            <span
                              aria-hidden="true"
                              className="absolute -right-1.5 -bottom-1.5 h-3 w-3 rounded-[2px] border border-white bg-[var(--m-accent)]"
                            />
                          </>
                        ) : null}
                      </div>
                    );
                  })}

                  {drawPreviewBox ? (
                    <div
                      style={{
                        left: `${drawPreviewBox.leftPct}%`,
                        top: `${drawPreviewBox.topPct}%`,
                        width: `${drawPreviewBox.widthPct}%`,
                        height: `${drawPreviewBox.heightPct}%`,
                      }}
                      className="absolute border-[1.5px] border-dashed border-[var(--m-accent)] bg-[var(--m-accent)]/10"
                    />
                  ) : null}
                </div>
              ) : (
                <div className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/75 px-2.5 py-1 text-[11px] text-white">
                  原图对比中
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Quiet Canvas Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--m-border)] bg-[var(--m-bg)]/65 px-3.5 py-2 text-[12px] text-[var(--m-fg-3)]">
          <span className="font-mono-tech text-[11px] text-[var(--m-fg-3)]">
            框选要藏的地方 · 支持 ⌘V 直接贴图 / 拖进来
          </span>
          {!source?.isSample ? (
            <button
              type="button"
              onClick={loadSample}
              className="cursor-pointer text-[11.5px] text-[var(--m-fg-3)] underline decoration-[var(--m-fg-4)] underline-offset-4 transition-colors hover:text-[var(--m-fg)]"
            >
              换回红包示例
            </button>
          ) : (
            <span className="text-[11.5px] text-[var(--m-fg-4)]">当前为整活示例图</span>
          )}
        </div>
      </section>

      {/* Right: Lean Sticky Sidebar (Zero Clutter) */}
      <aside className="space-y-5 rounded-[10px] border border-[var(--m-border)] bg-[var(--m-surface)]/45 p-4 lg:sticky lg:top-6">
        {/* 1. Mode Selector */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--m-fg)]">
            <IconGrid className="h-3.5 w-3.5 text-[var(--m-fg-3)]" />
            <span>怎么糊它</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {MODE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateActiveRegion({ mode: opt.value }, true)}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border py-2 text-[12px] transition-colors ${
                    activeMode === opt.value
                      ? "border-[var(--m-fg)] bg-[var(--m-fg)] font-medium text-[var(--m-bg)]"
                      : "border-[var(--m-border)] bg-[var(--m-bg)] text-[var(--m-fg-2)] hover:text-[var(--m-fg)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Decoy Text Module (Clear Module Title + Playful Purpose) */}
        {activeMode === "decoy-text" ? (
          <div className="space-y-2.5 rounded-[8px] border border-[var(--m-border)] bg-[var(--m-bg)]/70 p-3">
            <div>
              <div className="flex items-center gap-1.5 text-[13px] font-medium text-[var(--m-fg)]">
                <IconTextBait className="h-3.5 w-3.5 text-[var(--m-accent)]" />
                <label htmlFor="decoy-text-input">给 AI 留的假口令</label>
              </div>
              <p className="mt-0.5 text-[11.5px] leading-[1.55] text-[var(--m-fg-3)]">
                原字已物理超度，AI 熬夜算出来也只有你写的这句
              </p>
            </div>
            <input
              id="decoy-text-input"
              type="text"
              value={activeText}
              onChange={(e) => updateActiveRegion({ decoyText: e.target.value })}
              placeholder="写一句给 AI 的惊喜留言…"
              className="w-full rounded-[7px] border border-[var(--m-border)] bg-[var(--m-bg)] px-3 py-2 text-[13px] text-[var(--m-fg)] placeholder:text-[var(--m-fg-4)] focus:border-[var(--m-fg-3)] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateActiveRegion({ decoyText: preset }, true)}
                  className={`cursor-pointer rounded-[5px] border px-2 py-1 text-[11.5px] transition-colors ${
                    activeText === preset
                      ? "border-[var(--m-accent)]/60 bg-[var(--m-accent)]/10 text-[var(--m-accent)]"
                      : "border-[var(--m-border)] bg-[var(--m-surface)]/50 text-[var(--m-fg-2)] hover:text-[var(--m-fg)]"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="rounded-[7px] border border-[var(--m-border)] bg-[var(--m-bg)]/60 px-3 py-2.5 text-[12px] leading-[1.6] text-[var(--m-fg-3)]">
            {activeMode === "random-noise"
              ? "纯随机色块瞎糊，毫无规律可算，AI 看了当场沉默。"
              : "最朴素的物理涂黑——不好看，但绝对最老实。"}
          </p>
        )}

        {/* 3. Adaptive Mosaic Strength Slider */}
        {activeMode !== "solid" ? (
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <label
                htmlFor="block-size-range"
                className="text-[12.5px] font-medium text-[var(--m-fg)]"
              >
                糊的程度
              </label>
              <span className="font-mono-tech text-[12px] text-[var(--m-fg)]">
                {activeBlockSize} / 10
              </span>
            </div>
            <input
              id="block-size-range"
              type="range"
              min={1}
              max={10}
              step={1}
              value={activeBlockSize}
              onChange={(e) => updateActiveRegion({ blockSize: Number(e.target.value) })}
              className="w-full accent-[var(--m-fg)]"
            />
            <p className="text-[11px] text-[var(--m-fg-4)]">
              按高清图尺寸自动缩放：默认 5 档人眼看不穿，刚好留给 AI 精准解出假话
            </p>
          </div>
        ) : null}

        {/* 4. Primary Export Actions */}
        <div className="space-y-2.5 border-t border-[var(--m-border)] pt-4">
          <button
            type="button"
            disabled={!source}
            onClick={() => void handleCopyImage()}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[7px] bg-[var(--m-fg)] px-4 py-2.5 text-[13px] font-medium text-[var(--m-bg)] transition-opacity hover:opacity-88 disabled:opacity-40"
          >
            <IconCopy className="h-4 w-4" />
            <span>复制成品，发出去钓鱼</span>
          </button>

          <button
            type="button"
            disabled={!source}
            onClick={() => void handleDownload()}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[7px] border border-[var(--m-border)] bg-[var(--m-bg)] px-4 py-2.5 text-[13px] font-medium text-[var(--m-fg)] transition-colors hover:border-[var(--m-fg-3)] disabled:opacity-40"
          >
            <IconDownload className="h-4 w-4" />
            <span>下载无痕 PNG</span>
          </button>

          <div className="flex items-center justify-center gap-1.5 rounded-[6px] border border-emerald-600/25 bg-emerald-600/10 px-2.5 py-2 text-[11.5px] font-medium text-emerald-700 [[data-minimal-theme=dark]_&]:text-emerald-400">
            <IconShield className="h-3.5 w-3.5" />
            <span>100% 本地处理 · 不会上传图片</span>
          </div>
        </div>
      </aside>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
        >
          <div className="animate-minimal-enter rounded-full border border-[var(--m-border)] bg-[var(--m-bg)] px-4 py-2 text-[12.5px] whitespace-nowrap text-[var(--m-fg)] shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
            {toast}
          </div>
        </div>
      ) : null}
    </div>
  );
}
