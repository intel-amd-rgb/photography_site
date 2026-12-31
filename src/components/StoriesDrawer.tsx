import { ArrowUpRight, X } from 'lucide-react';
import type { WeddingPhoto } from '../data/weddings';

interface StoriesDrawerProps {
  photos: WeddingPhoto[];
  onClose: () => void;
  onSelectStory: (index: number) => void;
}

export function StoriesDrawer({ photos, onClose, onSelectStory }: StoriesDrawerProps) {
  return (
    <aside
      role="dialog"
      aria-modal="true"
      aria-label="Wedding stories index"
      className="fixed inset-0 top-16 z-40 flex justify-end bg-[#09080b]/60"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="thin-scroll flex h-full w-full max-w-[460px] flex-col overflow-y-auto border-l border-[#f5f2eb]/12 bg-[#121115] p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#f5f2eb]/12 pb-5">
          <div>
            <p className="text-xs text-[#c9a66b]">Curated Monographs</p>
            <h2 className="mt-1 font-display text-3xl font-medium text-[#f5f2eb]">
              Featured Stories
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close stories panel"
            className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#f5f2eb]/18 text-[#f5f2eb] hover:border-[#c9a66b] hover:text-[#c9a66b] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <ul className="mt-4 divide-y divide-[#f5f2eb]/10">
          {photos.map((photo, index) => (
            <li key={photo.id} className="py-5">
              <button
                type="button"
                onClick={() => onSelectStory(index)}
                className="group flex w-full items-start gap-4 text-left cursor-pointer"
              >
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-[2px] bg-[#1e1d22]">
                  <img
                    src={photo.imageUrl}
                    alt={photo.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-[#9e988e]">
                    <span className="font-mono text-[#c9a66b]">{photo.index}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="text-[#c9c3b8]">{photo.eventType}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{photo.location}</span>
                  </p>
                  <h3 className="mt-0.5 font-display text-xl font-medium text-[#f5f2eb] group-hover:text-[#c9a66b] transition-colors">
                    {photo.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#a8a298]">
                    {photo.couple} · {photo.season} {photo.year}
                  </p>
                </div>
                <ArrowUpRight
                  size={16}
                  className="mt-1 shrink-0 text-[#7d776d] transition-colors group-hover:text-[#c9a66b]"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
