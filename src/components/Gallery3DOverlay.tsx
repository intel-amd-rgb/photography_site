import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  MousePointerClick,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { WeddingPhoto } from '../data/weddings';
import type { FrameConfig } from '../utils/galleryMath';
import { SCROLL_CHAPTERS } from '../utils/scrollChoreography';
import { GalleryScene3D, type InteractionMode } from './GalleryScene3D';
import { FrameStudioPanel } from './FrameStudioPanel';

interface Gallery3DOverlayProps {
  photos: WeddingPhoto[];
  frameConfig: FrameConfig;
  onFrameConfigChange: (next: FrameConfig) => void;
  onSelectPhoto: (index: number) => void;
  onClose: () => void;
}

/**
 * Fullscreen white-and-black architectural 3D museum room overlay,
 * giving cross-device 3D exploration on demand without forcing a dark tunnel homepage.
 */
export function Gallery3DOverlay({
  photos,
  frameConfig,
  onFrameConfigChange,
  onSelectPhoto,
  onClose,
}: Gallery3DOverlayProps) {
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('scroll');
  const [activeChapterIndex, setActiveChapterIndex] = useState(1);
  const [frameStudioOpen, setFrameStudioOpen] = useState(false);
  const [resetOrbitTrigger, setResetOrbitTrigger] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const targetScrollProgressRef = useRef(SCROLL_CHAPTERS[1]?.center ?? 0.09);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleStep = useCallback(
    (delta: number) => {
      const next = Math.max(
        0,
        Math.min(SCROLL_CHAPTERS.length - 1, activeChapterIndex + delta)
      );
      setActiveChapterIndex(next);
      setInteractionMode('scroll');
      targetScrollProgressRef.current = SCROLL_CHAPTERS[next].center;
      window.dispatchEvent(new Event('scroll'));
    },
    [activeChapterIndex]
  );

  // Override scroll reading inside GalleryScene3D safely via wheel inside overlay
  useEffect(() => {
    if (interactionMode !== 'scroll') return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const next = Math.max(
        0,
        Math.min(1, targetScrollProgressRef.current + e.deltaY * 0.00055)
      );
      targetScrollProgressRef.current = next;
      window.dispatchEvent(new Event('scroll'));
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [interactionMode]);

  const activeChapter = SCROLL_CHAPTERS[activeChapterIndex] ?? SCROLL_CHAPTERS[0];
  const currentPhoto =
    activeChapter.kind === 'photo' &&
    activeChapter.photoIndex !== null &&
    activeChapter.photoIndex !== undefined
      ? photos[activeChapter.photoIndex]
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive 3D white museum gallery"
      className="fixed inset-0 z-40 bg-[#f6f6f4]"
    >
      {/* Top Minimal White Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-[#e4e4e0] bg-white/95 px-5 md:px-10">
        <div className="flex items-center gap-4 min-w-0">
          <span className="font-display text-2xl font-medium italic text-[#0a0a0a] whitespace-nowrap">
            Atelier Solène
          </span>
          <span aria-hidden="true" className="hidden h-4 w-px bg-[#d8d8d3] sm:block" />
          <span className="hidden truncate text-xs text-[#666662] sm:block">
            {currentPhoto
              ? `${currentPhoto.index} · ${currentPhoto.title}`
              : activeChapter.kind === 'finale'
                ? 'Amphitheater Finale'
                : '3D Museum Gallery'}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Exit 3D gallery"
          className="inline-flex h-9 items-center gap-1.5 border border-[#0a0a0a] bg-white px-4 text-xs font-medium text-[#0a0a0a] transition-colors hover:bg-[#0a0a0a] hover:text-white cursor-pointer whitespace-nowrap"
        >
          <X size={14} />
          <span>Exit 3D Gallery</span>
        </button>
      </div>

      {/* 3D Canvas Stage */}
      {webglUnavailable ? (
        <div className="flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="font-display text-3xl italic text-[#0a0a0a]">
            3D WebGL is unavailable on this browser
          </p>
          <p className="mt-2 max-w-md text-sm text-[#666662]">
            Please return to the editorial portfolio to browse every photograph in full resolution.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-6 h-10 bg-[#0a0a0a] px-6 text-xs font-medium text-white cursor-pointer"
          >
            Back to Portfolio
          </button>
        </div>
      ) : (
        <GalleryScene3D
          photos={photos}
          frameConfig={frameConfig}
          interactionMode={interactionMode}
          targetScrollProgressRef={targetScrollProgressRef}
          resetOrbitTrigger={resetOrbitTrigger}
          useExternalProgress
          onActiveChapterChange={setActiveChapterIndex}
          onSelectPhoto={onSelectPhoto}
          onWebGLUnavailable={() => setWebglUnavailable(true)}
          onToggleMode={() =>
            setInteractionMode((prev) => (prev === 'scroll' ? 'orbit' : 'scroll'))
          }
        />
      )}

      {/* Optional Frame Studio inside 3D Room */}
      {frameStudioOpen && (
        <FrameStudioPanel
          config={frameConfig}
          onChange={onFrameConfigChange}
          onClose={() => setFrameStudioOpen(false)}
        />
      )}

      {/* Sleek Bottom Gallery Controls */}
      {!webglUnavailable && (
        <div className="fixed bottom-5 left-1/2 z-50 flex w-[min(640px,calc(100vw-24px))] -translate-x-1/2 items-center justify-between gap-2 border border-[#d8d8d3] bg-white/96 px-3 py-2 text-[#0a0a0a] shadow-[0_12px_36px_rgba(0,0,0,0.08)]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setInteractionMode((prev) => (prev === 'scroll' ? 'orbit' : 'scroll'))
              }
              aria-pressed={interactionMode === 'orbit'}
              className={`inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                interactionMode === 'orbit'
                  ? 'bg-[#0a0a0a] text-white'
                  : 'border border-[#d8d8d3] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]'
              }`}
            >
              {interactionMode === 'orbit' ? (
                <MousePointerClick size={14} />
              ) : (
                <Compass size={14} />
              )}
              <span>{interactionMode === 'orbit' ? 'Guided Tour' : 'Free Orbit'}</span>
            </button>

            <button
              type="button"
              onClick={() => setFrameStudioOpen((prev) => !prev)}
              aria-pressed={frameStudioOpen}
              className={`inline-flex h-9 items-center gap-1.5 border px-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                frameStudioOpen
                  ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                  : 'border-[#d8d8d3] text-[#0a0a0a] hover:border-[#0a0a0a]'
              }`}
            >
              <SlidersHorizontal size={13} />
              <span className="hidden sm:inline">Frame Studio</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            {interactionMode === 'orbit' ? (
              <button
                type="button"
                onClick={() => setResetOrbitTrigger((n) => n + 1)}
                aria-label="Reset camera angle"
                className="flex h-9 w-9 items-center justify-center hover:bg-[#f2f2ef] cursor-pointer"
              >
                <RotateCcw size={15} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  disabled={activeChapterIndex <= 0}
                  aria-label="Previous exhibit"
                  className="flex h-9 w-9 items-center justify-center hover:bg-[#f2f2ef] disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="min-w-[44px] text-center font-mono text-xs tabular-nums text-[#52524e]">
                  {String(activeChapterIndex + 1).padStart(2, '0')}/
                  {String(SCROLL_CHAPTERS.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  disabled={activeChapterIndex >= SCROLL_CHAPTERS.length - 1}
                  aria-label="Next exhibit"
                  className="flex h-9 w-9 items-center justify-center hover:bg-[#f2f2ef] disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </>
            )}

            {currentPhoto && (
              <button
                type="button"
                onClick={() => onSelectPhoto(activeChapter.photoIndex!)}
                className="ml-1 hidden h-9 border border-[#d8d8d3] px-3 text-xs font-medium text-[#0a0a0a] hover:border-[#0a0a0a] sm:inline-flex sm:items-center cursor-pointer whitespace-nowrap"
              >
                Inspect Print
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
