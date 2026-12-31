import { ArrowDown, ArrowUpRight, Heart } from 'lucide-react';
import { STUDIO_METRICS, type WeddingPhoto } from '../data/weddings';
import { SCROLL_CHAPTERS } from '../utils/scrollChoreography';

interface ScrollChaptersProps {
  photos: WeddingPhoto[];
  favorites: string[];
  activeChapterIndex: number;
  hiddenForOrbit: boolean;
  onJumpToChapter: (chapterIndex: number) => void;
  onInspectPhoto: (photoIndex: number) => void;
  onToggleFavorite: (photoId: string) => void;
  onBookDate: () => void;
  onExplore3D: () => void;
}

/**
 * Pure Danilo & Sharon editorial typography floating directly over the
 * full-viewport white & black 3D WebGL scroll journey.
 */
export function ScrollChapters({
  photos,
  favorites,
  activeChapterIndex,
  hiddenForOrbit,
  onJumpToChapter,
  onInspectPhoto,
  onToggleFavorite,
  onBookDate,
  onExplore3D,
}: ScrollChaptersProps) {
  return (
    <>
      <div
        className={`relative z-10 transition-opacity duration-300 ${
          hiddenForOrbit ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        {/* Chapter 00 — Arrival Hero (Danilo & Sharon style over live 3D rings) */}
        <section
          id="chapter-0"
          aria-label="Atelier Solène arrival"
          className="flex h-[100dvh] w-full flex-col items-center justify-between px-6 pb-20 pt-24 text-center md:px-12 md:pb-24"
        >
          <p className="font-sans text-[11px] font-medium tracking-[0.22em] text-[#666662] uppercase">
            Weddings · Engagements · Birthday Parties
          </p>

          <div className="relative isolate my-auto max-w-4xl px-6 pb-6 pt-44 md:px-14 md:pb-8 md:pt-52">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -bottom-4 top-28 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.74)_52%,rgba(255,255,255,0)_80%)] md:top-36"
            />
            <h1 className="leading-[0.94] text-[#0a0a0a] text-balance">
              <span className="block font-display text-[clamp(3.1rem,7.2vw,6.4rem)] font-normal italic tracking-[-0.02em]">
                Real editorial
              </span>
              <span className="block font-sans text-[clamp(2.5rem,5.9vw,5.1rem)] font-light tracking-[0.06em]">
                WEDDING
              </span>
              <span className="block font-display text-[clamp(3.1rem,7.2vw,6.4rem)] font-normal italic tracking-[-0.02em]">
                photography.
              </span>
            </h1>

            <p className="mx-auto mt-5 font-sans text-[11px] tracking-[0.22em] text-[#4a4a46] uppercase md:text-[12px]">
              Allowing your unique moments to age gracefully
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
              <button
                type="button"
                onClick={() => onJumpToChapter(1)}
                className="inline-flex h-11 items-center gap-2 bg-[#0a0a0a] px-6 text-xs font-medium tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#2a2a28] cursor-pointer"
              >
                <span>Scroll to Enter</span>
                <ArrowDown size={13} />
              </button>

              <button
                type="button"
                onClick={onExplore3D}
                className="border-b border-[#0a0a0a]/55 pb-1 text-xs font-medium tracking-[0.08em] text-[#0a0a0a] uppercase transition-colors hover:border-[#0a0a0a] cursor-pointer"
              >
                Orbit in 3D
              </button>
            </div>
          </div>

          <span aria-hidden="true" className="h-6 w-px bg-[#0a0a0a]/25" />
        </section>

        {/* Chapters 01..10 — Floating Minimalist Editorial Stories Opposite Each 3D Frame */}
        {photos.map((photo, idx) => {
          const ch = SCROLL_CHAPTERS[idx + 1];
          const isSaved = favorites.includes(photo.id);
          const alignRight = ch.side === 'right';

          return (
            <section
              key={photo.id}
              id={`chapter-${idx + 1}`}
              aria-label={`Chapter ${photo.index}: ${photo.title}`}
              className="flex h-[100dvh] w-full items-end px-6 pb-24 pt-20 md:items-center md:px-14 lg:px-20"
            >
              <div
                className={`mx-auto flex w-full max-w-[1380px] ${
                  alignRight ? 'md:justify-end' : 'md:justify-start'
                }`}
              >
                <article className="w-full max-w-[380px] border border-[#0a0a0a]/[0.08] bg-white/92 p-6 backdrop-blur-md md:p-7">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-mono text-[11px] tracking-[0.06em] text-[#52524e]">
                      <span className="text-[#0a0a0a]">{photo.index}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{photo.eventType}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{photo.year}</span>
                    </p>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(photo.id)}
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved
                          ? `Remove ${photo.title} from shortlist`
                          : `Save ${photo.title} to shortlist`
                      }
                      className={`flex h-9 w-9 items-center justify-center border transition-colors cursor-pointer ${
                        isSaved
                          ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                          : 'border-[#d4d4cf] bg-white/80 text-[#0a0a0a] hover:border-[#0a0a0a]'
                      }`}
                    >
                      <Heart size={14} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="mt-3 font-display text-[clamp(2.2rem,3.6vw,3.3rem)] font-normal italic leading-[1.03] text-[#0a0a0a] text-balance">
                    {photo.title}
                  </h2>

                  <p className="mt-1.5 text-[13px] font-medium text-[#222220]">{photo.couple}</p>
                  <p className="mt-0.5 text-xs text-[#666662]">
                    {photo.location} · {photo.season} {photo.year}
                  </p>

                  <p className="mt-4 text-[14px] leading-[1.68] text-[#40403c]">{photo.story}</p>

                  <div className="mt-5 flex items-center gap-6 border-t border-[#d8d8d3] pt-4">
                    <button
                      type="button"
                      onClick={() => onInspectPhoto(idx)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] text-[#0a0a0a] uppercase border-b border-[#0a0a0a] pb-0.5 transition-opacity hover:opacity-70 cursor-pointer whitespace-nowrap"
                    >
                      <span>Inspect Print</span>
                      <ArrowUpRight size={13} />
                    </button>

                    <button
                      type="button"
                      onClick={onExplore3D}
                      className="text-xs font-medium tracking-[0.06em] text-[#52524e] uppercase transition-colors hover:text-[#0a0a0a] cursor-pointer whitespace-nowrap"
                    >
                      Orbit 3D
                    </button>
                  </div>
                </article>
              </div>
            </section>
          );
        })}

        {/* Finale Chapter 11 — White Amphitheater + Danilo & Sharon "Dear Atelier Solène," */}
        <section
          id={`chapter-${SCROLL_CHAPTERS.length - 1}`}
          aria-label="Reserve your celebration date"
          className="flex h-[100dvh] w-full flex-col items-center justify-end px-6 pb-24 pt-20 text-center"
        >
          <div className="w-full max-w-[740px] border border-[#e0e0da] bg-white/94 px-6 py-6 md:px-10 md:py-7">
            <p className="font-sans text-[11px] font-medium tracking-[0.2em] text-[#666662] uppercase">
              Reserve Your Date
            </p>
            <h2 className="mt-1.5 font-display text-[clamp(2.2rem,4vw,3.4rem)] font-normal italic leading-[1.06] text-[#0a0a0a]">
              Dear Atelier Solène,
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-[#52524e] md:text-sm">
              Worldwide commissions for weddings, engagements, and milestone evenings—crafted to
              endure in black, white, and fine-art print.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-4 border-y border-[#e4e4e0] py-3.5 md:grid-cols-4">
              {STUDIO_METRICS.map((metric) => (
                <div key={metric.label}>
                  <p className="font-display text-2xl font-medium tabular-nums text-[#0a0a0a]">
                    {metric.value}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#666662]">{metric.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={onBookDate}
                className="inline-flex h-10 items-center gap-2 bg-[#0a0a0a] px-6 text-xs font-medium tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#2a2a28] cursor-pointer"
              >
                <span>Write an Inquiry</span>
                <ArrowUpRight size={13} />
              </button>

              <button
                type="button"
                onClick={onExplore3D}
                className="inline-flex h-10 items-center border border-[#0a0a0a] bg-white px-6 text-xs font-medium tracking-[0.06em] text-[#0a0a0a] uppercase transition-colors hover:bg-[#0a0a0a] hover:text-white cursor-pointer"
              >
                Orbit Amphitheater
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Right-Edge Minimal Hairline Scroll Progress Rail */}
      {!hiddenForOrbit && (
        <nav
          aria-label="Scroll chapter navigation"
          className="fixed right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex"
        >
          {SCROLL_CHAPTERS.map((ch, idx) => {
            const active = activeChapterIndex === idx;
            const label =
              ch.kind === 'intro'
                ? 'Arrival'
                : ch.kind === 'finale'
                  ? 'Contact'
                  : photos[ch.photoIndex ?? 0]?.title ?? ch.index;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onJumpToChapter(idx)}
                aria-current={active ? 'step' : undefined}
                aria-label={`Scroll to ${label}`}
                title={label}
                className="group flex items-center gap-2 py-0.5 cursor-pointer"
              >
                <span
                  className={`font-mono text-[10px] tabular-nums transition-opacity ${
                    active ? 'opacity-100 text-[#0a0a0a]' : 'opacity-0 group-hover:opacity-100 text-[#666662]'
                  }`}
                >
                  {ch.index}
                </span>
                <span
                  className={`block transition-all ${
                    active
                      ? 'h-[1.5px] w-6 bg-[#0a0a0a]'
                      : 'h-[1.5px] w-3 bg-[#0a0a0a]/25 group-hover:w-5 group-hover:bg-[#0a0a0a]/65'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
}
