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
  monochrome: boolean;
  activeChapterIndex: number;
  totalChapters: number;
  chapterLabel: string;
  onToggleMode: () => void;
  onToggleFrameStudio: () => void;
  onToggleMonochrome: () => void;
  onStepChapter: (delta: number) => void;
  onResetOrbit: () => void;
  onOpenArchive: () => void;
}

export function BottomDock({
  interactionMode,
  frameStudioOpen,
  monochrome,
  activeChapterIndex,
  totalChapters,
  chapterLabel,
  onToggleMode,
  onToggleFrameStudio,
  onToggleMonochrome,
  onStepChapter,
  onResetOrbit,
  onOpenArchive,
}: BottomDockProps) {
  const isOrbit = interactionMode === 'orbit';

  return (
    <div className="fixed bottom-4 left-1/2 z-20 flex w-[min(820px,calc(100vw-20px))] -translate-x-1/2 items-center justify-between gap-1 border border-[#d8d8d3] bg-white px-2 py-1.5 text-[#0a0a0a] shadow-[0_12px_36px_rgba(0,0,0,0.06)] sm:gap-2 sm:px-3 sm:py-2 md:px-4">
      {/* Primary 3D Controls */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleMode}
          aria-pressed={isOrbit}
          className={`flex h-8 items-center gap-1.5 px-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer sm:h-9 sm:px-3 ${
            isOrbit
              ? 'bg-[#0a0a0a] text-white'
              : 'border border-[#d8d8d3] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]'
          }`}
        >
          {isOrbit ? <MousePointerClick size={14} /> : <Compass size={14} />}
          <span className="sm:hidden">{isOrbit ? 'Scroll' : '3D'}</span>
          <span className="hidden sm:inline">{isOrbit ? 'Resume Scroll' : 'Explore in 3D'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleFrameStudio}
          aria-pressed={frameStudioOpen}
          aria-label="Frame Studio"
          className={`flex h-8 items-center gap-1.5 border px-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer sm:h-9 sm:px-2.5 ${
            frameStudioOpen
              ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
              : 'border-[#d8d8d3] text-[#0a0a0a] hover:border-[#0a0a0a]'
          }`}
        >
          <SlidersHorizontal size={13} />
          <span className="hidden sm:inline">Frames</span>
        </button>

        <button
          type="button"
          onClick={onToggleMonochrome}
          aria-pressed={monochrome}
          aria-label={monochrome ? 'Switch 3D frames to color' : 'Switch 3D frames to black and white'}
          className={`flex h-8 items-center border px-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer sm:h-9 sm:px-2.5 ${
            monochrome
              ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
              : 'border-[#d8d8d3] text-[#52524e] hover:border-[#0a0a0a] hover:text-[#0a0a0a]'
          }`}
        >
          <span>{monochrome ? 'B&W' : 'Color'}</span>
        </button>
      </div>

      {/* Active Chapter Label */}
      <p className="hidden min-w-0 truncate text-xs text-[#666662] lg:block">
        {isOrbit ? 'Drag to orbit · Scroll or pinch to zoom' : chapterLabel}
      </p>

      {/* Step / Reset / Archive */}
      <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
        {!isOrbit ? (
          <>
            <button
              type="button"
              onClick={() => onStepChapter(-1)}
              disabled={activeChapterIndex <= 0}
              aria-label="Previous chapter"
              className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-[#f2f2ef] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed sm:h-9 sm:w-9"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="min-w-[40px] text-center font-mono text-[11px] tabular-nums text-[#40403c] sm:min-w-[44px] sm:text-xs">
              {String(activeChapterIndex + 1).padStart(2, '0')}/{String(totalChapters).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => onStepChapter(1)}
              disabled={activeChapterIndex >= totalChapters - 1}
              aria-label="Next chapter"
              className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-[#f2f2ef] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed sm:h-9 sm:w-9"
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
            className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-[#f2f2ef] cursor-pointer sm:h-9 sm:w-9"
          >
            <RotateCcw size={15} />
          </button>
        )}

        <button
          type="button"
          onClick={onOpenArchive}
          aria-label="Open archive"
          title="Open archive"
          className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-[#f2f2ef] cursor-pointer sm:h-9 sm:w-9"
        >
          <Grid2x2 size={15} />
        </button>
      </div>
    </div>
  );
}
