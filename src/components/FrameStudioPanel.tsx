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
      aria-label="3D Frame and Mat Studio"
      className="fixed bottom-20 left-1/2 z-30 w-[min(640px,calc(100vw-24px))] -translate-x-1/2 rounded-sm border border-[#f5f2eb]/16 bg-[#121115]/96 p-4 text-[#f5f2eb] md:p-5"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#f5f2eb]/10 pb-3">
        <div>
          <p className="text-[11px] font-medium tracking-wide text-[#c9a66b]">
            Live 3D Customizer
          </p>
          <h2 className="mt-0.5 font-display text-xl font-medium text-[#f5f2eb]">
            Frame &amp; Mat Studio
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-[#9e988e]">
            {formatFrameConfigSummary(config)}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {!isDefault && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_FRAME_CONFIG)}
              aria-label="Reset frame studio to defaults"
              className="flex h-8 items-center gap-1.5 rounded-sm border border-[#f5f2eb]/18 px-2.5 text-[11px] text-[#c9c3b8] transition-colors hover:border-[#c9a66b] hover:text-[#c9a66b] cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close frame studio"
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#f5f2eb]/18 text-[#c9c3b8] transition-colors hover:border-[#c9a66b] hover:text-[#c9a66b] cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Frame Finish */}
        <div>
          <p className="text-[11px] font-medium text-[#b4aea4]">Frame Finish</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {FRAME_FINISH_PRESETS.map((preset) => {
              const active = config.finish === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, finish: preset.id })}
                  className={`flex items-center gap-2 rounded-sm border px-2 py-1.5 text-left text-[11px] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#c9a66b] bg-[#c9a66b]/14 text-[#f5f2eb]'
                      : 'border-[#f5f2eb]/14 text-[#b4aea4] hover:border-[#f5f2eb]/35 hover:text-[#f5f2eb]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 rounded-[2px] border border-white/25"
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
          <p className="text-[11px] font-medium text-[#b4aea4]">Matboard Tone</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {MAT_COLOR_PRESETS.map((preset) => {
              const active = config.matColor === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, matColor: preset.id })}
                  className={`flex items-center gap-2 rounded-sm border px-2 py-1.5 text-left text-[11px] transition-colors cursor-pointer ${
                    active
                      ? 'border-[#c9a66b] bg-[#c9a66b]/14 text-[#f5f2eb]'
                      : 'border-[#f5f2eb]/14 text-[#b4aea4] hover:border-[#f5f2eb]/35 hover:text-[#f5f2eb]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 rounded-[2px] border border-white/25"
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
          <p className="text-[11px] font-medium text-[#b4aea4]">Mat Border</p>
          <div className="mt-2 flex gap-1.5">
            {MAT_WIDTH_PRESETS.map((preset) => {
              const active = config.matWidth === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...config, matWidth: preset.id })}
                  className={`flex h-[30px] flex-1 items-center justify-center rounded-sm border text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#c9a66b] bg-[#c9a66b] text-[#0c0b0e]'
                      : 'border-[#f5f2eb]/14 text-[#b4aea4] hover:border-[#f5f2eb]/35 hover:text-[#f5f2eb]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] leading-snug text-[#7e786e]">
            Applies live to all 10 framed exhibits and your print preview.
          </p>
        </div>
      </div>
    </aside>
  );
}
