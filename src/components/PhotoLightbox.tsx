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
  isSaved: boolean;
  totalCount: number;
  currentIndex: number;
  onFrameConfigChange: (next: FrameConfig) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleSave: (id: string) => void;
  onBookSimilar: (photo: WeddingPhoto) => void;
}

export function PhotoLightbox({
  photo,
  frameConfig,
  isSaved,
  totalCount,
  currentIndex,
  onFrameConfigChange,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080b]/94 p-4 md:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-[1240px] flex-col overflow-hidden rounded-sm border border-[#f5f2eb]/14 bg-[#121115] lg:flex-row">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photograph viewer"
          className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-sm border border-[#f5f2eb]/20 bg-[#0c0b0e]/90 text-[#f5f2eb] transition-colors hover:border-[#c9a66b] hover:text-[#c9a66b] cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Live Custom-Framed Photograph Preview Stage */}
        <div className="relative flex min-h-[300px] flex-1 items-center justify-center bg-[#09080b] p-5 md:p-10 lg:min-h-[540px]">
          {imgFailed ? (
            <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center rounded-sm border border-[#f5f2eb]/10 bg-gradient-to-br from-[#23201c] to-[#121115] p-6 text-center">
              <p className="font-display text-2xl text-[#f5f2eb]">{photo.title}</p>
              <p className="mt-1 text-sm text-[#9e988e]">{photo.location}</p>
            </div>
          ) : (
            <div
              className="transition-all duration-200"
              style={{
                border: `10px solid ${finish.cssBorder}`,
                padding: `${matWidth.cssPaddingPx}px`,
                backgroundColor: matColor.swatchHex,
                boxShadow: '0 24px 64px rgba(0,0,0,0.65)',
              }}
            >
              <img
                src={photo.imageUrl}
                alt={photo.alt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="block max-h-[46vh] w-auto max-w-full object-contain lg:max-h-[64vh]"
              />
            </div>
          )}

          {/* Prev / Next arrows */}
          <button
            type="button"
            onClick={onPrev}
            aria-label="View previous photograph"
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-[#f5f2eb]/18 bg-[#0c0b0e]/85 text-[#f5f2eb] transition-colors hover:border-[#c9a66b] hover:text-[#c9a66b] cursor-pointer"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="View next photograph"
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-[#f5f2eb]/18 bg-[#0c0b0e]/85 text-[#f5f2eb] transition-colors hover:border-[#c9a66b] hover:text-[#c9a66b] cursor-pointer"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Editorial Details, Live Frame Customizer & EXIF Sidebar */}
        <div className="thin-scroll flex w-full flex-col justify-between overflow-y-auto border-t border-[#f5f2eb]/12 p-5 lg:w-[380px] lg:border-t-0 lg:border-l lg:p-7">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#9e988e] font-mono tabular-nums">
              <span className="text-[#c9a66b]">
                {String(currentIndex + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#d4cfc6]">{photo.eventType}</span>
              <span aria-hidden="true">·</span>
              <span>{photo.year}</span>
            </div>

            <h2 className="mt-2.5 font-display text-3xl font-medium leading-tight text-[#f5f2eb] text-balance">
              {photo.title}
            </h2>
            <p className="mt-1 text-sm text-[#c9a66b]">{photo.couple}</p>
            <p className="mt-0.5 text-xs text-[#9e988e]">
              {photo.location} · {photo.season} {photo.year}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#d4cfc6]">{photo.story}</p>

            {/* Quick Inline Custom Frame Controls */}
            <div className="mt-5 border-t border-[#f5f2eb]/12 pt-4">
              <h3 className="text-xs font-medium text-[#c9a66b]">Preview Custom Frame</h3>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {FRAME_FINISH_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={`Frame finish: ${preset.label}`}
                    aria-pressed={frameConfig.finish === preset.id}
                    title={preset.label}
                    onClick={() => onFrameConfigChange({ ...frameConfig, finish: preset.id })}
                    className={`h-7 w-7 rounded-sm border transition-transform cursor-pointer ${
                      frameConfig.finish === preset.id
                        ? 'scale-105 border-[#c9a66b] ring-1 ring-[#c9a66b]'
                        : 'border-[#f5f2eb]/22 hover:scale-105'
                    }`}
                    style={{ backgroundColor: preset.swatchHex }}
                  />
                ))}
                <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#f5f2eb]/14" />
                {MAT_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={`Mat tone: ${preset.label}`}
                    aria-pressed={frameConfig.matColor === preset.id}
                    title={preset.label}
                    onClick={() => onFrameConfigChange({ ...frameConfig, matColor: preset.id })}
                    className={`h-7 w-7 rounded-sm border transition-transform cursor-pointer ${
                      frameConfig.matColor === preset.id
                        ? 'scale-105 border-[#c9a66b] ring-1 ring-[#c9a66b]'
                        : 'border-[#f5f2eb]/22 hover:scale-105'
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
                    className={`h-7 flex-1 rounded-sm border text-[11px] font-medium transition-colors cursor-pointer ${
                      frameConfig.matWidth === preset.id
                        ? 'border-[#c9a66b] bg-[#c9a66b] text-[#0c0b0e]'
                        : 'border-[#f5f2eb]/16 text-[#a8a298] hover:text-[#f5f2eb]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Camera EXIF Metadata */}
            <div className="mt-5 border-t border-[#f5f2eb]/12 pt-4">
              <h3 className="text-xs font-medium text-[#9e988e]">Technical Notes</h3>
              <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                <div>
                  <dt className="text-[#7e786e]">Camera</dt>
                  <dd className="mt-0.5 text-[#f5f2eb]">{photo.exif.camera}</dd>
                </div>
                <div>
                  <dt className="text-[#7e786e]">Lens</dt>
                  <dd className="mt-0.5 text-[#f5f2eb]">{photo.exif.lens}</dd>
                </div>
                <div>
                  <dt className="text-[#7e786e]">Exposure</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-[#f5f2eb]">
                    {photo.exif.aperture} · {photo.exif.shutter}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#7e786e]">Edition</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-[#f5f2eb]">
                    {photo.printSize}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-[#f5f2eb]/12 pt-4">
            <button
              type="button"
              onClick={() => onToggleSave(photo.id)}
              aria-pressed={isSaved}
              className={`flex h-10 w-full items-center justify-center gap-2 rounded-sm border text-xs font-medium tracking-wide transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[#c9a66b] bg-[#c9a66b]/15 text-[#c9a66b]'
                  : 'border-[#f5f2eb]/20 text-[#f5f2eb] hover:border-[#f5f2eb]/45'
              }`}
            >
              <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved to Shortlist' : 'Save to Shortlist'}</span>
            </button>
            <button
              type="button"
              onClick={() => onBookSimilar(photo)}
              className="flex h-10 w-full items-center justify-center rounded-sm bg-[#c9a66b] text-xs font-medium tracking-wide text-[#0c0b0e] transition-colors hover:bg-[#d8b880] cursor-pointer"
            >
              Inquire About a {photo.eventType}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
