import { ArrowUpRight } from 'lucide-react';
import type { WeddingPhoto } from '../data/weddings';

interface MenuOverlayProps {
  photos: WeddingPhoto[];
  savedCount: number;
  onClose: () => void;
  onJumpToChapter: (chapterIdx: number) => void;
  onOpenArchive: () => void;
  onOpenFrameStudio: () => void;
  onOpenInquiry: () => void;
  onToggleOrbit: () => void;
}

export function MenuOverlay({
  photos,
  savedCount,
  onClose,
  onJumpToChapter,
  onOpenArchive,
  onOpenFrameStudio,
  onOpenInquiry,
  onToggleOrbit,
}: MenuOverlayProps) {
  const primaryLinks = [
    { label: 'Arrival', num: '00', action: () => onJumpToChapter(0) },
    { label: 'Real Celebrations', num: '01', action: () => onJumpToChapter(1) },
    { label: 'Portfolio Archive', num: '02', action: onOpenArchive, meta: savedCount > 0 ? `${savedCount} saved` : `${photos.length} prints` },
    { label: 'Frame & Mat Studio', num: '03', action: onOpenFrameStudio },
    { label: 'Free 3D Orbit', num: '04', action: onToggleOrbit },
    { label: 'Contact', num: '05', action: onOpenInquiry },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation menu"
      className="fixed inset-0 z-30 flex flex-col justify-between bg-white px-6 pb-10 pt-24 text-[#0a0a0a] md:px-14 md:pt-28"
    >
      <div className="mx-auto grid w-full max-w-[1320px] flex-1 grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <nav aria-label="Full screen menu" className="lg:col-span-8">
          <ul className="divide-y divide-[#ecece8] border-y border-[#ecece8]">
            {primaryLinks.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    item.action();
                  }}
                  className="group flex w-full items-baseline justify-between gap-4 py-4 text-left md:py-5 cursor-pointer"
                >
                  <span className="flex items-baseline gap-4 md:gap-6">
                    <span className="font-mono text-[11px] tabular-nums text-[#7a7a75]">
                      {item.num}
                    </span>
                    <span className="font-display text-[clamp(2rem,4.6vw,3.85rem)] font-normal italic leading-[1.06] text-[#0a0a0a] transition-transform duration-200 group-hover:translate-x-2">
                      {item.label}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 text-xs text-[#666662]">
                    {item.meta && <span className="hidden sm:inline">{item.meta}</span>}
                    <ArrowUpRight
                      size={18}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-6 lg:col-span-4 lg:pl-10">
          <div>
            <p className="text-[11px] tracking-[0.16em] text-[#7a7a75] uppercase">
              Selected Chapters
            </p>
            <ul className="mt-3 space-y-2">
              {photos.slice(0, 6).map((p, idx) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToChapter(idx + 1);
                    }}
                    className="flex w-full items-baseline justify-between gap-3 text-left text-xs text-[#4a4a46] transition-colors hover:text-[#0a0a0a] cursor-pointer"
                  >
                    <span className="truncate">
                      {p.index} · {p.title}
                    </span>
                    <span className="shrink-0 text-[11px] text-[#8a8a84]">{p.eventType}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#ecece8] pt-5 text-xs text-[#666662]">
            <p className="text-[#0a0a0a]">studio@ateliersolene.com</p>
            <p className="mt-1">Lake Como · Paris · London · Worldwide</p>
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between text-[11px] text-[#7a7a75]">
        <span>Weddings · Engagements · Birthday Parties</span>
        <span>© {new Date().getFullYear()} Atelier Solène</span>
      </div>
    </div>
  );
}
