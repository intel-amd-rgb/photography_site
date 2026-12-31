import { ArrowDown, Eye, Heart } from 'lucide-react';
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
      {/* Semantic vertical scroll container driving the fixed 3D WebGL stage */}
      <div
        className={`relative z-10 transition-opacity duration-300 ${
          hiddenForOrbit ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        {/* Arrival Hero (Chapter 00) */}
        <section
          id="chapter-0"
          aria-label="Atelier Solène arrival"
          className="flex h-[100dvh] w-full flex-col items-center justify-end px-4 pb-24 pt-20 text-center"
        >
          <div className="max-w-lg rounded-sm border border-[#f5f2eb]/14 bg-[#0c0b0e]/84 px-5 py-4 md:px-7 md:py-5">
            <p className="text-[11px] font-medium tracking-wide text-[#c9a66b]">
              Weddings · Engagements · Milestone Birthdays
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-medium leading-[1.06] tracking-tight text-[#f5f2eb] text-balance md:text-[44px]">
              Sculpted Light &amp; Timeless Celebrations
            </h1>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#b8b1a6] md:text-sm">
              Scroll through ten framed stories as custom finishes, interlocking gold rings, and
              3D parallax titles glide into focus.
            </p>
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onJumpToChapter(1)}
                className="flex h-9 items-center gap-2 rounded-sm bg-[#c9a66b] px-4 text-xs font-medium tracking-wide text-[#0c0b0e] transition-colors hover:bg-[#d8b880] cursor-pointer"
              >
                <span>Begin Journey</span>
                <ArrowDown size={14} />
              </button>
              <button
                type="button"
                onClick={onExplore3D}
                className="flex h-9 items-center gap-2 rounded-sm border border-[#f5f2eb]/22 px-4 text-xs font-medium text-[#f5f2eb] transition-colors hover:border-[#c9a66b] hover:text-[#c9a66b] cursor-pointer"
              >
                <Eye size={14} />
                <span>Explore in 3D</span>
              </button>
            </div>
          </div>
        </section>

        {/* 6 Scroll-Choreographed Wedding Photo Chapters */}
        {photos.map((photo, idx) => {
          const ch = SCROLL_CHAPTERS[idx + 1];
          const isSaved = favorites.includes(photo.id);
          const alignRight = ch.side === 'right';

          return (
            <section
              key={photo.id}
              id={`chapter-${idx + 1}`}
              aria-label={`Chapter ${photo.index}: ${photo.title}`}
              className="flex h-[100dvh] w-full items-end px-4 pb-24 pt-20 md:items-center md:px-14"
            >
              <div
                className={`mx-auto flex w-full max-w-[1320px] ${
                  alignRight ? 'md:justify-end' : 'md:justify-start'
                }`}
              >
                <article className="w-full max-w-[385px] rounded-sm border border-[#f5f2eb]/14 bg-[#0c0b0e]/88 p-5 md:p-6">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-[#9e988e]">
                      <span className="font-mono text-[#c9a66b]">{photo.index}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[#d4cfc6]">{photo.eventType}</span>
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
                      className={`flex h-9 w-9 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
                        isSaved
                          ? 'border-[#c9a66b] bg-[#c9a66b]/15 text-[#c9a66b]'
                          : 'border-[#f5f2eb]/18 text-[#c9c3b8] hover:border-[#c9a66b] hover:text-[#c9a66b]'
                      }`}
                    >
                      <Heart size={14} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-[#f5f2eb] md:text-4xl">
                    {photo.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#c9a66b]">{photo.couple}</p>
                  <p className="mt-0.5 text-xs text-[#9e988e]">
                    {photo.location} · {photo.season} {photo.year}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-[#cfc9be]">{photo.story}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#f5f2eb]/10 pt-3 font-mono text-[11px] tabular-nums text-[#9e988e]">
                    <span>{photo.exif.camera}</span>
                    <span aria-hidden="true">·</span>
                    <span>{photo.exif.lens}</span>
                    <span aria-hidden="true">·</span>
                    <span>{photo.exif.aperture}</span>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onInspectPhoto(idx)}
                      className="h-10 rounded-sm bg-[#c9a66b] px-4 text-xs font-medium tracking-wide text-[#0c0b0e] transition-colors hover:bg-[#d8b880] whitespace-nowrap cursor-pointer"
                    >
                      Inspect Print
                    </button>
                    <button
                      type="button"
                      onClick={onExplore3D}
                      className="h-10 rounded-sm border border-[#f5f2eb]/20 px-4 text-xs font-medium text-[#f5f2eb] transition-colors hover:border-[#c9a66b] hover:text-[#c9a66b] whitespace-nowrap cursor-pointer"
                    >
                      Orbit in 3D
                    </button>
                  </div>
                </article>
              </div>
            </section>
          );
        })}

        {/* Finale Booking Showcase */}
        <section
          id={`chapter-${SCROLL_CHAPTERS.length - 1}`}
          aria-label="Reserve your celebration date"
          className="flex h-[100dvh] w-full flex-col items-center justify-end px-4 pb-24 pt-20 text-center"
        >
          <div className="w-full max-w-[720px] rounded-sm border border-[#f5f2eb]/14 bg-[#0c0b0e]/88 px-5 py-4 md:px-8 md:py-5">
            <p className="text-[11px] font-medium tracking-wide text-[#c9a66b]">
              Weddings · Engagements · Birthday Parties
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-[#f5f2eb] md:text-4xl">
              Reserve Your Celebration Date
            </h2>
            <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-[#b4aea4] md:text-sm">
              Limited commissions accepted each year worldwide so every wedding, engagement, and
              milestone birthday receives heirloom print craft.
            </p>

            <div className="mt-3.5 grid grid-cols-2 gap-3 border-y border-[#f5f2eb]/12 py-3 md:grid-cols-4">
              {STUDIO_METRICS.map((metric) => (
                <div key={metric.label}>
                  <p className="font-display text-xl font-medium tabular-nums text-[#f5f2eb] md:text-2xl">
                    {metric.value}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#9e988e]">{metric.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onBookDate}
                className="h-9 rounded-sm bg-[#c9a66b] px-5 text-xs font-medium tracking-wide text-[#0c0b0e] transition-colors hover:bg-[#d8b880] cursor-pointer"
              >
                Inquire for Your Date
              </button>
              <button
                type="button"
                onClick={onExplore3D}
                className="h-9 rounded-sm border border-[#f5f2eb]/22 px-5 text-xs font-medium text-[#f5f2eb] transition-colors hover:border-[#c9a66b] hover:text-[#c9a66b] cursor-pointer"
              >
                Orbit Complete Crown
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Right-Edge Chapter Progress Rail (desktop) */}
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
                  ? 'Book Date'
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
                    active ? 'opacity-100 text-[#c9a66b]' : 'opacity-0 group-hover:opacity-100 text-[#b4aea4]'
                  }`}
                >
                  {ch.index}
                </span>
                <span
                  className={`block transition-all ${
                    active
                      ? 'h-[2px] w-6 bg-[#c9a66b]'
                      : 'h-[2px] w-3 bg-[#f5f2eb]/30 group-hover:w-5 group-hover:bg-[#f5f2eb]/70'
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
