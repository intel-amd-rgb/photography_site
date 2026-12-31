import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import type { WeddingPhoto } from '../data/weddings';
import {
  FRAME_FINISH_PRESETS,
  MAT_COLOR_PRESETS,
  MAT_WIDTH_PRESETS,
  getFrameFinishPreset,
  getMatColorPreset,
  getMatWidthPreset,
  type FrameConfig,
} from '../utils/galleryMath';

interface PhotoLightboxProps {
  photo: WeddingPhoto;
  frameConfig: FrameConfig;
  monochrome: boolean;
  isSaved: boolean;
  totalCount: number;
  currentIndex: number;
  onFrameConfigChange: (next: FrameConfig) => void;
  onToggleMonochrome: (next: boolean) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleSave: (id: string) => void;
  onBookSimilar: (photo: WeddingPhoto) => void;
}

export function PhotoLightbox({
  photo,
  frameConfig,
  monochrome,
  isSaved,
  totalCount,
  currentIndex,
  onFrameConfigChange,
  onToggleMonochrome,
  onClose,
  onPrev,
  onNext,
  onToggleSave,
  onBookSimilar,
}: PhotoLightboxProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photo.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onPrev, onNext]);

  const finish = getFrameFinishPreset(frameConfig.finish);
  const matColor = getMatColorPreset(frameConfig.matColor);
  const matWidth = getMatWidthPreset(frameConfig.matWidth);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photograph details: ${photo.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 p-4 md:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-[1260px] flex-col overflow-hidden border border-[#d8d8d3] bg-white lg:flex-row">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photograph viewer"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center border border-[#d8d8d3] bg-white text-[#0a0a0a] transition-colors hover:border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Live Custom-Framed Photograph Preview Stage */}
        <div className="relative flex min-h-[300px] flex-1 items-center justify-center bg-[#f4f4f1] p-6 md:p-10 lg:min-h-[560px]">
          {imgFailed ? (
            <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center border border-[#e4e4e0] bg-white p-6 text-center">
              <p className="font-display text-2xl italic text-[#0a0a0a]">{photo.title}</p>
              <p className="mt-1 text-sm text-[#666662]">{photo.location}</p>
            </div>
          ) : (
            <div
              className="transition-all duration-200"
              style={{
                border: `10px solid ${finish.cssBorder}`,
                padding: `${matWidth.cssPaddingPx}px`,
                backgroundColor: matColor.swatchHex,
                boxShadow: '0 22px 50px rgba(0,0,0,0.14)',
              }}
            >
              <img
                src={photo.imageUrl}
                alt={photo.alt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`block max-h-[46vh] w-auto max-w-full object-contain transition-all duration-300 lg:max-h-[64vh] ${
                  monochrome ? 'grayscale contrast-[1.08]' : ''
                }`}
              />
            </div>
          )}

          {/* Prev / Next arrows */}
          <button
            type="button"
            onClick={onPrev}
            aria-label="View previous photograph"
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#d8d8d3] bg-white/95 text-[#0a0a0a] transition-colors hover:border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white cursor-pointer"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="View next photograph"
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#d8d8d3] bg-white/95 text-[#0a0a0a] transition-colors hover:border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white cursor-pointer"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Editorial Details, Live Frame Customizer & EXIF Sidebar */}
        <div className="thin-scroll flex w-full flex-col justify-between overflow-y-auto border-t border-[#e4e4e0] bg-white p-6 lg:w-[390px] lg:border-l lg:border-t-0 lg:p-7">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#666662]">
              <span className="text-[#0a0a0a]">
                {String(currentIndex + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{photo.eventType}</span>
              <span aria-hidden="true">·</span>
              <span>{photo.year}</span>
            </div>

            <h2 className="mt-2.5 font-display text-3xl font-medium italic leading-tight text-[#0a0a0a] text-balance">
              {photo.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#2d2d2a]">{photo.couple}</p>
            <p className="mt-0.5 text-xs text-[#666662]">
              {photo.location} · {photo.season} {photo.year}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#52524e]">{photo.story}</p>

            {/* Color / B&W toggle */}
            <div className="mt-5 flex gap-1.5 border-t border-[#ecece8] pt-4">
              <button
                type="button"
                aria-pressed={!monochrome}
                onClick={() => onToggleMonochrome(false)}
                className={`h-8 flex-1 border text-[11px] font-medium transition-colors cursor-pointer ${
                  !monochrome
                    ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                    : 'border-[#d8d8d3] text-[#52524e] hover:border-[#0a0a0a]'
                }`}
              >
                Color
              </button>
              <button
                type="button"
                aria-pressed={monochrome}
                onClick={() => onToggleMonochrome(true)}
                className={`h-8 flex-1 border text-[11px] font-medium transition-colors cursor-pointer ${
                  monochrome
                    ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                    : 'border-[#d8d8d3] text-[#52524e] hover:border-[#0a0a0a]'
                }`}
              >
                Black &amp; White
              </button>
            </div>

            {/* Quick Inline Custom Frame Controls */}
            <div className="mt-4 border-t border-[#ecece8] pt-4">
              <h3 className="text-xs font-medium text-[#0a0a0a]">Preview Custom Frame</h3>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {FRAME_FINISH_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={`Frame finish: ${preset.label}`}
                    aria-pressed={frameConfig.finish === preset.id}
                    title={preset.label}
                    onClick={() => onFrameConfigChange({ ...frameConfig, finish: preset.id })}
                    className={`h-7 w-7 border transition-transform cursor-pointer ${
                      frameConfig.finish === preset.id
                        ? 'scale-105 border-[#0a0a0a] ring-1 ring-[#0a0a0a] ring-offset-1'
                        : 'border-[#c8c8c2] hover:scale-105'
                    }`}
                    style={{ backgroundColor: preset.swatchHex }}
                  />
                ))}
                <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#e4e4e0]" />
                {MAT_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={`Mat tone: ${preset.label}`}
                    aria-pressed={frameConfig.matColor === preset.id}
                    title={preset.label}
                    onClick={() => onFrameConfigChange({ ...frameConfig, matColor: preset.id })}
                    className={`h-7 w-7 border transition-transform cursor-pointer ${
                      frameConfig.matColor === preset.id
                        ? 'scale-105 border-[#0a0a0a] ring-1 ring-[#0a0a0a] ring-offset-1'
                        : 'border-[#c8c8c2] hover:scale-105'
                    }`}
                    style={{ backgroundColor: preset.swatchHex }}
                  />
                ))}
              </div>
              <div className="mt-2.5 flex gap-1.5">
                {MAT_WIDTH_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={frameConfig.matWidth === preset.id}
                    onClick={() => onFrameConfigChange({ ...frameConfig, matWidth: preset.id })}
                    className={`h-8 flex-1 border text-[11px] font-medium transition-colors cursor-pointer ${
                      frameConfig.matWidth === preset.id
                        ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                        : 'border-[#d8d8d3] text-[#52524e] hover:border-[#0a0a0a]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Camera EXIF Metadata */}
            <div className="mt-5 border-t border-[#ecece8] pt-4">
              <h3 className="text-xs font-medium text-[#666662]">Technical Notes</h3>
              <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <div>
                  <dt className="text-[#787873]">Camera</dt>
                  <dd className="mt-0.5 text-[#0a0a0a]">{photo.exif.camera}</dd>
                </div>
                <div>
                  <dt className="text-[#787873]">Lens</dt>
                  <dd className="mt-0.5 text-[#0a0a0a]">{photo.exif.lens}</dd>
                </div>
                <div>
                  <dt className="text-[#787873]">Exposure</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-[#0a0a0a]">
                    {photo.exif.aperture} · {photo.exif.shutter}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#787873]">Edition</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-[#0a0a0a]">
                    {photo.printSize}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-[#ecece8] pt-4">
            <button
              type="button"
              onClick={() => onToggleSave(photo.id)}
              aria-pressed={isSaved}
              className={`flex h-10 w-full items-center justify-center gap-2 border text-xs font-medium tracking-wide transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[#0a0a0a] bg-[#f4f4f1] text-[#0a0a0a]'
                  : 'border-[#d8d8d3] text-[#0a0a0a] hover:border-[#0a0a0a]'
              }`}
            >
              <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved to Shortlist' : 'Save to Shortlist'}</span>
            </button>
            <button
              type="button"
              onClick={() => onBookSimilar(photo)}
              className="flex h-10 w-full items-center justify-center bg-[#0a0a0a] text-xs font-medium tracking-wide text-white transition-colors hover:bg-[#2a2a28] cursor-pointer"
            >
              Inquire About a {photo.eventType}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
