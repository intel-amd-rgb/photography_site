import { RotateCcw, X } from 'lucide-react';
import {
  DEFAULT_FRAME_CONFIG,
  FRAME_FINISH_PRESETS,
  MAT_COLOR_PRESETS,
  MAT_WIDTH_PRESETS,
  formatFrameConfigSummary,
  type FrameConfig,
} from '../utils/galleryMath';

interface FrameStudioPanelProps {
  config: FrameConfig;
  onChange: (next: FrameConfig) => void;
  onClose: () => void;
}

export function FrameStudioPanel({ config, onChange, onClose }: FrameStudioPanelProps) {
  const isDefault =
    config.finish === DEFAULT_FRAME_CONFIG.finish &&
    config.matColor === DEFAULT_FRAME_CONFIG.matColor &&
    config.matWidth === DEFAULT_FRAME_CONFIG.matWidth;

  return (
    <aside
      role="dialog"
      aria-label="Frame and Mat Studio"
      className="fixed bottom-20 left-1/2 z-50 w-[min(660px,calc(100vw-24px))] -translate-x-1/2 border border-[#d8d8d3] bg-white p-5 text-[#0a0a0a] shadow-[0_24px_60px_rgba(0,0,0,0.14)] md:p-6"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#ecece8] pb-3.5">
        <div>
          <p className="text-[11px] font-medium tracking-[0.04em] text-[#666662]">
            Live Customizer
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-medium italic text-[#0a0a0a]">
            Frame &amp; Mat Studio
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-[#666662]">
            {formatFrameConfigSummary(config)}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {!isDefault && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_FRAME_CONFIG)}
              aria-label="Reset frame studio to defaults"
              className="flex h-8 items-center gap-1.5 border border-[#d8d8d3] px-2.5 text-[11px] text-[#52524e] transition-colors hover:border-[#0a0a0a] hover:text-[#0a0a0a] cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close frame studio"
            className="flex h-8 w-8 items-center justify-center border border-[#d8d8d3] text-[#0a0a0a] transition-colors hover:border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Frame Finish */}
        <div>
          <p className="text-[11px] font-medium text-[#52524e]">Frame Finish</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {FRAME_FINISH_PRESETS.map((preset) => {
              const active = config.finish === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, finish: preset.id })}
                  className={`flex items-center gap-2 border px-2 py-1.5 text-left text-[11px] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                      : 'border-[#d8d8d3] text-[#40403c] hover:border-[#0a0a0a]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 border border-black/20"
                    style={{ backgroundColor: preset.swatchHex }}
                  />
                  <span className="truncate">{preset.label.split(' ').slice(-1)[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mat Color */}
        <div>
          <p className="text-[11px] font-medium text-[#52524e]">Matboard Tone</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {MAT_COLOR_PRESETS.map((preset) => {
              const active = config.matColor === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, matColor: preset.id })}
                  className={`flex items-center gap-2 border px-2 py-1.5 text-left text-[11px] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                      : 'border-[#d8d8d3] text-[#40403c] hover:border-[#0a0a0a]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 border border-black/20"
                    style={{ backgroundColor: preset.swatchHex }}
                  />
                  <span className="truncate">{preset.label.split(' ').slice(-1)[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mat Border Width */}
        <div>
          <p className="text-[11px] font-medium text-[#52524e]">Mat Border</p>
          <div className="mt-2 flex gap-1.5">
            {MAT_WIDTH_PRESETS.map((preset) => {
              const active = config.matWidth === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, matWidth: preset.id })}
                  className={`flex h-[32px] flex-1 items-center justify-center border text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                      : 'border-[#d8d8d3] text-[#40403c] hover:border-[#0a0a0a]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] leading-snug text-[#666662]">
            Applies live to your lightbox print preview and the 3D gallery room.
          </p>
        </div>
      </div>
    </aside>
  );
}
