import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { WeddingPhoto } from '../data/weddings';
import { TiltFrame } from './TiltFrame';

interface FeaturedStoriesProps {
  photos: WeddingPhoto[];
  onInspectPhoto: (photo: WeddingPhoto) => void;
  onInquire: (eventType?: WeddingPhoto['eventType']) => void;
}

export function FeaturedStories({ photos, onInspectPhoto, onInquire }: FeaturedStoriesProps) {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  // Curated flagship stories spanning Wedding, Engagement, and Birthday Party
  const spotlightIds = [
    'amalfi-golden-hour',
    'paris-balcony-engagement',
    'candlelight-milestone-birthday',
  ];
  const featured = spotlightIds
    .map((id) => photos.find((p) => p.id === id))
    .filter((p): p is WeddingPhoto => Boolean(p));

  return (
    <>
      {/* Jet Black Editorial Press Statement Band */}
      <section
        aria-label="Editorial feature quote"
        className="w-full bg-[#0a0a0a] px-5 py-20 text-white md:px-10 md:py-28"
      >
        <div className="mx-auto max-w-[980px] text-center">
          <p className="text-xs tracking-[0.14em] text-[#a3a39e]">FEATURED EDITORIAL</p>
          <blockquote className="mt-6 font-display text-[clamp(1.9rem,4vw,3.35rem)] font-normal italic leading-[1.18] tracking-[-0.01em] text-white text-balance">
            “Is there anyone who preserves fleeting emotion and architectural beauty with such quiet
            restraint as Atelier Solène?”
          </blockquote>
          <p className="mt-7 text-xs tracking-[0.12em] text-[#b8b8b2]">
            VOGUE WEDDINGS <span aria-hidden="true">·</span> HARPER’S BAZAAR BRIDE
          </p>
        </div>
      </section>

      {/* Featured Real Celebrations — Alternating Asymmetric Editorial Spreads */}
      <section id="stories" className="w-full scroll-mt-16 border-b border-[#e4e4e0] bg-white px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-6 border-b border-[#e4e4e0] pb-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[13px] text-[#666662]">Featured Celebrations</p>
              <h2 className="mt-3 text-[#0a0a0a] leading-[1.02]">
                <span className="font-sans text-[clamp(2rem,3.6vw,3.1rem)] font-light tracking-[-0.02em]">
                  A great story is a{' '}
                </span>
                <span className="font-display text-[clamp(2.3rem,4.1vw,3.6rem)] font-normal italic">
                  story well told.
                </span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onInquire()}
              className="group inline-flex items-center gap-1.5 self-start border-b border-[#0a0a0a]/40 pb-1 text-[13px] font-medium text-[#0a0a0a] transition-colors hover:border-[#0a0a0a] md:self-auto cursor-pointer whitespace-nowrap"
            >
              <span>Check Availability</span>
              <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          <div className="mt-14 space-y-20 md:space-y-28">
            {featured.map((photo, idx) => {
              const reversed = idx % 2 === 1;
              const isPortrait = photo.aspectRatio < 1;

              return (
                <article
                  key={photo.id}
                  className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16"
                >
                  <div
                    className={`lg:col-span-7 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
                  >
                    <TiltFrame maxTiltDeg={3}>
                      <button
                        type="button"
                        onClick={() => onInspectPhoto(photo)}
                        aria-label={`Explore story: ${photo.title}`}
                        className={`group relative block w-full overflow-hidden bg-[#f2f2ef] text-left cursor-pointer ${
                          isPortrait ? 'aspect-[4/4.2] max-h-[620px]' : 'aspect-[4/3]'
                        }`}
                      >
                        {failedIds[photo.id] ? (
                          <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                            <p className="font-display text-3xl text-[#0a0a0a]">{photo.title}</p>
                            <p className="mt-1 text-sm text-[#666662]">{photo.location}</p>
                          </div>
                        ) : (
                          <img
                            src={photo.imageUrl}
                            alt={photo.alt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedIds((prev) => ({
                                ...prev,
                                [photo.id]: true,
                              }))
                            }
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        )}
                      </button>
                    </TiltFrame>
                  </div>

                  <div
                    className={`flex flex-col items-start lg:col-span-5 ${
                      reversed ? 'lg:order-1 lg:pr-8' : 'lg:order-2 lg:pl-8'
                    }`}
                  >
                    <p className="text-xs text-[#666662]">
                      <span className="font-mono tabular-nums text-[#0a0a0a]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{photo.eventType}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{photo.location}</span>
                    </p>

                    <h3 className="mt-4 font-display text-[clamp(2rem,3.4vw,3.1rem)] font-normal italic leading-[1.08] text-[#0a0a0a] text-balance">
                      {photo.title}
                    </h3>

                    <p className="mt-2 text-sm font-medium text-[#2d2d2a]">{photo.couple}</p>

                    <p className="mt-5 max-w-[44ch] text-[15px] leading-[1.7] text-[#52524e]">
                      {photo.story}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-6">
                      <button
                        type="button"
                        onClick={() => onInspectPhoto(photo)}
                        className="inline-flex h-11 items-center gap-2 border border-[#0a0a0a] bg-transparent px-6 text-xs font-medium tracking-[0.02em] text-[#0a0a0a] transition-colors hover:bg-[#0a0a0a] hover:text-white cursor-pointer whitespace-nowrap"
                      >
                        <span>Explore Story</span>
                        <ArrowUpRight size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onInquire(photo.eventType)}
                        className="border-b border-[#0a0a0a]/30 pb-0.5 text-xs text-[#52524e] transition-colors hover:border-[#0a0a0a] hover:text-[#0a0a0a] cursor-pointer whitespace-nowrap"
                      >
                        Inquire for {photo.eventType}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
