import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Grid2x2,
  MousePointerClick,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { InteractionMode } from './GalleryScene3D';

interface BottomDockProps {
  interactionMode: InteractionMode;
  frameStudioOpen: boolean;
  activeChapterIndex: number;
  totalChapters: number;
  chapterLabel: string;
  onToggleMode: () => void;
  onToggleFrameStudio: () => void;
  onStepChapter: (delta: number) => void;
  onResetOrbit: () => void;
  onOpenArchive: () => void;
}

export function BottomDock({
  interactionMode,
  frameStudioOpen,
  activeChapterIndex,
  totalChapters,
  chapterLabel,
  onToggleMode,
  onToggleFrameStudio,
  onStepChapter,
  onResetOrbit,
  onOpenArchive,
}: BottomDockProps) {
  const isOrbit = interactionMode === 'orbit';

  return (
    <div className="fixed bottom-4 left-1/2 z-20 flex w-[min(760px,calc(100vw-24px))] -translate-x-1/2 items-center justify-between gap-2 rounded-sm border border-[#f5f2eb]/16 bg-[#141317]/95 px-2.5 py-2 text-[#f5f2eb] md:px-4">
      {/* Primary Controls: Orbit Toggle + Live Frame Studio */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleMode}
          aria-pressed={isOrbit}
          className={`flex h-9 items-center gap-1.5 rounded-sm px-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
            isOrbit
              ? 'bg-[#c9a66b] text-[#0c0b0e] hover:bg-[#d8b880]'
              : 'bg-[#f5f2eb]/12 text-[#f5f2eb] hover:bg-[#c9a66b] hover:text-[#0c0b0e]'
          }`}
        >
          {isOrbit ? <MousePointerClick size={14} /> : <Compass size={14} />}
          <span>{isOrbit ? 'Resume Scroll' : 'Explore in 3D'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleFrameStudio}
          aria-pressed={frameStudioOpen}
          aria-label="Frame Studio"
          className={`flex h-9 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
            frameStudioOpen
              ? 'border-[#c9a66b] bg-[#c9a66b]/18 text-[#c9a66b]'
              : 'border-[#f5f2eb]/16 text-[#c9c3b8] hover:border-[#c9a66b] hover:text-[#c9a66b]'
          }`}
        >
          <SlidersHorizontal size={13} />
          <span className="hidden sm:inline">Frame Studio</span>
        </button>
      </div>

      {/* Current Chapter Indicator */}
      <p className="hidden min-w-0 truncate text-xs text-[#b4aea4] md:block">
        {isOrbit ? 'Drag to orbit · Scroll or pinch to zoom' : chapterLabel}
      </p>

      {/* Chapter Step / Reset / Archive */}
      <div className="flex items-center gap-1 shrink-0">
        {!isOrbit ? (
          <>
            <button
              type="button"
              onClick={() => onStepChapter(-1)}
              disabled={activeChapterIndex <= 0}
              aria-label="Previous chapter"
              className="flex h-9 w-9 items-center justify-center rounded-sm transition-colors hover:bg-[#f5f2eb]/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="min-w-[44px] text-center font-mono text-xs tabular-nums text-[#c9c3b8]">
              {String(activeChapterIndex + 1).padStart(2, '0')}/{String(totalChapters).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => onStepChapter(1)}
              disabled={activeChapterIndex >= totalChapters - 1}
              aria-label="Next chapter"
              className="flex h-9 w-9 items-center justify-center rounded-sm transition-colors hover:bg-[#f5f2eb]/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onResetOrbit}
            aria-label="Reset camera angle"
            title="Reset camera angle (R)"
            className="flex h-9 w-9 items-center justify-center rounded-sm transition-colors hover:bg-[#f5f2eb]/10 cursor-pointer"
          >
            <RotateCcw size={15} />
          </button>
        )}

        <button
          type="button"
          onClick={onOpenArchive}
          aria-label="Open grid archive"
          title="Open grid archive"
          className="flex h-9 w-9 items-center justify-center rounded-sm transition-colors hover:bg-[#f5f2eb]/10 cursor-pointer"
        >
          <Grid2x2 size={15} />
        </button>
      </div>
    </div>
  );
}
