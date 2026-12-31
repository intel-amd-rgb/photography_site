import { useState } from 'react';
import { ArrowDownRight, Box } from 'lucide-react';
import { STUDIO_METRICS, type WeddingPhoto } from '../data/weddings';
import { TiltFrame } from './TiltFrame';

interface EditorialHeroProps {
  leftPhoto: WeddingPhoto;
  rightPhoto: WeddingPhoto;
  onExplorePortfolio: () => void;
  onOpen3DGallery: () => void;
  onInspectPhoto: (photo: WeddingPhoto) => void;
}

export function EditorialHero({
  leftPhoto,
  rightPhoto,
  onExplorePortfolio,
  onOpen3DGallery,
  onInspectPhoto,
}: EditorialHeroProps) {
  const [leftFailed, setLeftFailed] = useState(false);
  const [rightFailed, setRightFailed] = useState(false);

  return (
    <section
      aria-label="Atelier Solène editorial showcase"
      className="w-full border-b border-[#e4e4e0] bg-white"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-stretch lg:min-h-[calc(100svh-176px)] lg:grid-cols-12">
        {/* Left Editorial Typography Column */}
        <div className="flex flex-col justify-between px-5 py-12 md:px-10 md:py-16 lg:col-span-6 lg:py-20 lg:pr-14">
          <p className="text-[13px] tracking-[0.02em] text-[#666662]">
            Weddings <span aria-hidden="true">·</span> Engagements{' '}
            <span aria-hidden="true">·</span> Birthday Parties
          </p>

          <div className="my-10 lg:my-0">
            <h1 className="text-[#0a0a0a] text-balance leading-[0.98]">
              <span className="block font-display text-[clamp(3rem,6vw,5.4rem)] font-normal italic tracking-[-0.02em]">
                Real editorial
              </span>
              <span className="block font-sans text-[clamp(2.5rem,5.2vw,4.55rem)] font-light tracking-[0.04em]">
                WEDDING
              </span>
              <span className="block font-display text-[clamp(3rem,6vw,5.4rem)] font-normal italic tracking-[-0.02em]">
                photography.
              </span>
            </h1>

            <p className="mt-7 max-w-[44ch] text-[15px] leading-[1.65] text-[#4d4d49]">
              Timeless, unscripted stories composed with fashion-editorial clarity—preserving
              weddings, proposals, and milestone celebrations in crisp black, white, and natural
              light.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onExplorePortfolio}
                className="inline-flex h-12 items-center gap-2.5 bg-[#0a0a0a] px-7 text-[13px] font-medium tracking-[0.02em] text-white transition-colors hover:bg-[#2a2a28] cursor-pointer whitespace-nowrap"
              >
                <span>View Portfolio</span>
                <ArrowDownRight size={15} />
              </button>

              <button
                type="button"
                onClick={onOpen3DGallery}
                className="group inline-flex items-center gap-2 border-b border-[#0a0a0a]/45 py-1.5 text-[13px] font-medium text-[#0a0a0a] transition-colors hover:border-[#0a0a0a] cursor-pointer whitespace-nowrap"
              >
                <Box size={15} />
                <span>Open 3D Gallery</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-[#73736e]">
            Lake Como <span aria-hidden="true">·</span> Paris <span aria-hidden="true">·</span>{' '}
            London <span aria-hidden="true">·</span> Worldwide
          </p>
        </div>

        {/* Right Split Diptych Visual Column (Monochrome + Luminous Editorial Pairing) */}
        <div className="grid grid-cols-2 gap-[2px] bg-white lg:col-span-6 lg:border-l lg:border-[#e4e4e0]">
          <TiltFrame maxTiltDeg={3} className="min-h-[340px] sm:min-h-[420px] lg:min-h-full">
            <button
              type="button"
              onClick={() => onInspectPhoto(leftPhoto)}
              aria-label={`Inspect photograph: ${leftPhoto.title}`}
              className="group relative block h-full w-full overflow-hidden bg-[#f2f2ef] text-left cursor-pointer"
            >
              {leftFailed ? (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#f2f2ef] p-6 text-center">
                  <p className="font-display text-2xl text-[#0a0a0a]">{leftPhoto.title}</p>
                  <p className="mt-1 text-xs text-[#666662]">{leftPhoto.location}</p>
                </div>
              ) : (
                <img
                  src={leftPhoto.imageUrl}
                  alt={leftPhoto.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setLeftFailed(true)}
                  className="h-full w-full object-cover grayscale contrast-[1.06] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="font-display text-lg italic text-white">{leftPhoto.title}</p>
                <p className="text-[11px] text-white/80">{leftPhoto.location}</p>
              </div>
            </button>
          </TiltFrame>

          <TiltFrame maxTiltDeg={3} className="min-h-[340px] sm:min-h-[420px] lg:min-h-full">
            <button
              type="button"
              onClick={() => onInspectPhoto(rightPhoto)}
              aria-label={`Inspect photograph: ${rightPhoto.title}`}
              className="group relative block h-full w-full overflow-hidden bg-[#f2f2ef] text-left cursor-pointer"
            >
              {rightFailed ? (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#f2f2ef] p-6 text-center">
                  <p className="font-display text-2xl text-[#0a0a0a]">{rightPhoto.title}</p>
                  <p className="mt-1 text-xs text-[#666662]">{rightPhoto.location}</p>
                </div>
              ) : (
                <img
                  src={rightPhoto.imageUrl}
                  alt={rightPhoto.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setRightFailed(true)}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="font-display text-lg italic text-white">{rightPhoto.title}</p>
                <p className="text-[11px] text-white/80">{rightPhoto.location}</p>
              </div>
            </button>
          </TiltFrame>
        </div>
      </div>

      {/* Full-Width Hairline Studio Metrics Strip */}
      <div className="border-t border-[#e4e4e0] bg-[#f8f8f6]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-y divide-[#e4e4e0] px-5 sm:grid-cols-4 sm:divide-y-0 sm:divide-x md:px-10">
          {STUDIO_METRICS.map((metric) => (
            <div key={metric.label} className="py-5 sm:px-6 sm:first:pl-0 sm:last:pr-0">
              <p className="font-display text-[28px] font-medium leading-none tabular-nums text-[#0a0a0a] md:text-[32px]">
                {metric.value}
              </p>
              <p className="mt-1.5 text-xs text-[#666662]">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
