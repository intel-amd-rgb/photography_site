import { useState } from 'react';
import { Box, Heart, SlidersHorizontal } from 'lucide-react';
import type { WeddingPhoto } from '../data/weddings';
import { filterPhotosByCollection, type CollectionFilter } from '../utils/galleryMath';
import { TiltFrame } from './TiltFrame';

interface PortfolioSectionProps {
  photos: WeddingPhoto[];
  favorites: string[];
  monochrome: boolean;
  onToggleMonochrome: (next: boolean) => void;
  onToggleSave: (id: string) => void;
  onInspectPhoto: (photo: WeddingPhoto) => void;
  onOpen3DGallery: () => void;
  onOpenFrameStudio: () => void;
}

export function PortfolioSection({
  photos,
  favorites,
  monochrome,
  onToggleMonochrome,
  onToggleSave,
  onInspectPhoto,
  onOpen3DGallery,
  onOpenFrameStudio,
}: PortfolioSectionProps) {
  const [filter, setFilter] = useState<CollectionFilter>('all');
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const visiblePhotos = filterPhotosByCollection(photos, favorites, filter);

  const filterTabs: { id: CollectionFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: photos.length },
    { id: 'Wedding', label: 'Weddings', count: photos.filter((p) => p.eventType === 'Wedding').length },
    {
      id: 'Engagement',
      label: 'Engagements',
      count: photos.filter((p) => p.eventType === 'Engagement').length,
    },
    {
      id: 'Birthday Party',
      label: 'Birthdays',
      count: photos.filter((p) => p.eventType === 'Birthday Party').length,
    },
    { id: 'saved', label: 'Saved', count: favorites.length },
  ];

  return (
    <section
      id="portfolio"
      className="w-full scroll-mt-16 border-b border-[#e4e4e0] bg-[#f8f8f6] px-5 py-20 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Editorial Heading */}
        <div className="text-center">
          <h2 className="text-[#0a0a0a] leading-[1.06]">
            <span className="font-sans text-[clamp(1.75rem,3.6vw,3.1rem)] font-light tracking-[0.04em]">
              PROFOUND. MOVING.{' '}
            </span>
            <span className="font-display text-[clamp(2.2rem,4.4vw,3.8rem)] font-normal italic">
              Unique.
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#666662]">
            Explore our curated archive across weddings, engagements, and milestone evenings—toggle
            black &amp; white film view or step inside the interactive 3D museum room.
          </p>
        </div>

        {/* Interactive Toolbar: Filter Tabs + Color/B&W Toggle + 3D Gallery Launch */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-y border-[#e4e4e0] py-4 lg:flex-row lg:items-center">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter portfolio by occasion"
          >
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(tab.id)}
                  className={`h-9 px-3.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0a0a0a] text-white'
                      : 'border border-transparent text-[#52524e] hover:border-[#d4d4cf] hover:text-[#0a0a0a]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Color / Monochrome Film Toggle */}
            <div
              className="flex items-center border border-[#d4d4cf] bg-white p-0.5"
              role="group"
              aria-label="Photography color mode"
            >
              <button
                type="button"
                aria-pressed={!monochrome}
                onClick={() => onToggleMonochrome(false)}
                className={`h-8 px-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  !monochrome ? 'bg-[#0a0a0a] text-white' : 'text-[#52524e] hover:text-[#0a0a0a]'
                }`}
              >
                Color
              </button>
              <button
                type="button"
                aria-pressed={monochrome}
                onClick={() => onToggleMonochrome(true)}
                className={`h-8 px-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  monochrome ? 'bg-[#0a0a0a] text-white' : 'text-[#52524e] hover:text-[#0a0a0a]'
                }`}
              >
                Black &amp; White
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenFrameStudio}
              className="inline-flex h-9 items-center gap-1.5 border border-[#d4d4cf] bg-white px-3.5 text-xs font-medium text-[#0a0a0a] transition-colors hover:border-[#0a0a0a] whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal size={13} />
              <span>Frame Studio</span>
            </button>

            <button
              type="button"
              onClick={onOpen3DGallery}
              className="inline-flex h-9 items-center gap-1.5 bg-[#0a0a0a] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#2a2a28] whitespace-nowrap cursor-pointer"
            >
              <Box size={13} />
              <span>Open 3D Gallery</span>
            </button>
          </div>
        </div>

        {/* Portfolio Gallery Grid */}
        {visiblePhotos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="font-display text-3xl italic text-[#0a0a0a]">No saved photographs yet</p>
            <p className="mt-2 max-w-sm text-sm text-[#666662]">
              Tap the heart icon on any frame to curate a personal shortlist for your inquiry.
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-6 h-10 bg-[#0a0a0a] px-6 text-xs font-medium text-white transition-colors hover:bg-[#2a2a28] cursor-pointer"
            >
              View All Photographs
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePhotos.map((photo, idx) => {
              const isSaved = favorites.includes(photo.id);
              const isWideSpan = filter === 'all' && (idx === 2 || idx === 9);
              return (
                <article
                  key={photo.id}
                  className={`group flex flex-col ${isWideSpan ? 'lg:col-span-2' : ''}`}
                >
                  <TiltFrame maxTiltDeg={3} className="w-full">
                    <div
                      className={`relative w-full overflow-hidden bg-[#ededeb] ${
                        isWideSpan ? 'aspect-[16/9]' : 'aspect-[4/3]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onInspectPhoto(photo)}
                        aria-label={`Inspect photograph: ${photo.title}`}
                        className="block h-full w-full cursor-pointer text-left"
                      >
                        {failedIds[photo.id] ? (
                          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                            <p className="font-display text-2xl text-[#0a0a0a]">{photo.title}</p>
                            <p className="mt-1 text-xs text-[#666662]">{photo.location}</p>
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
                            className={`h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.03] ${
                              monochrome ? 'grayscale contrast-[1.08]' : ''
                            }`}
                          />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleSave(photo.id)}
                        aria-pressed={isSaved}
                        aria-label={
                          isSaved
                            ? `Remove ${photo.title} from shortlist`
                            : `Save ${photo.title} to shortlist`
                        }
                        className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center border transition-colors cursor-pointer ${
                          isSaved
                            ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                            : 'border-white/70 bg-white/90 text-[#0a0a0a] hover:border-[#0a0a0a]'
                        }`}
                      >
                        <Heart size={14} fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </TiltFrame>

                  <div className="mt-4 flex items-start justify-between gap-4 border-b border-[#e4e4e0] pb-4">
                    <div className="min-w-0">
                      <p className="text-[11px] text-[#666662]">
                        <span className="font-mono tabular-nums text-[#0a0a0a]">{photo.index}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{photo.eventType}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{photo.location}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => onInspectPhoto(photo)}
                        className="mt-1 block truncate text-left font-display text-2xl font-medium text-[#0a0a0a] hover:italic cursor-pointer"
                      >
                        {photo.title}
                      </button>
                      <p className="text-xs text-[#666662]">{photo.couple}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectPhoto(photo)}
                      className="mt-1 shrink-0 text-xs font-medium text-[#0a0a0a] underline decoration-[#0a0a0a]/30 underline-offset-4 transition-colors hover:decoration-[#0a0a0a] cursor-pointer"
                    >
                      View Print
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
