import { useState } from 'react';
import { Eye, Heart, X } from 'lucide-react';
import { STUDIO_METRICS, type WeddingPhoto } from '../data/weddings';
import { filterPhotosByCollection, type CollectionFilter } from '../utils/galleryMath';

interface ArchiveDrawerProps {
  photos: WeddingPhoto[];
  favorites: string[];
  isFallbackMode: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onInspectPhoto: (index: number) => void;
  onFocusIn3D: (index: number) => void;
}

export function ArchiveDrawer({
  photos,
  favorites,
  isFallbackMode,
  onClose,
  onToggleSave,
  onInspectPhoto,
  onFocusIn3D,
}: ArchiveDrawerProps) {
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
      role="dialog"
      aria-modal={!isFallbackMode}
      aria-label="Celebration photography archive"
      className="thin-scroll fixed inset-0 top-16 z-40 overflow-y-auto bg-[#0c0b0e]"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-10 md:py-12">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#f5f2eb]/12 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs text-[#c9a66b]">Weddings · Engagements · Birthday Parties</p>
            <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-[#f5f2eb] md:text-5xl">
              Exhibition Archive
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#a8a298]">
              Browse every framed celebration, filter by occasion, save favorites to your shortlist,
              or jump straight back into the 3D scroll corridor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div
              className="flex flex-wrap items-center gap-1 rounded-sm border border-[#f5f2eb]/14 bg-[#151418] p-1"
              role="group"
              aria-label="Filter photographs by celebration"
            >
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-sm px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    filter === tab.id
                      ? 'bg-[#c9a66b] text-[#0c0b0e]'
                      : 'text-[#a8a298] hover:text-[#f5f2eb]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            {!isFallbackMode && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Return to 3D gallery"
                className="flex h-10 items-center gap-1.5 rounded-sm border border-[#f5f2eb]/20 px-3.5 text-xs font-medium text-[#f5f2eb] transition-colors hover:border-[#c9a66b] hover:text-[#c9a66b] whitespace-nowrap cursor-pointer"
              >
                <X size={15} />
                <span>3D View</span>
              </button>
            )}
          </div>
        </div>

        {/* Studio Metrics Strip */}
        <div className="grid grid-cols-2 gap-6 border-b border-[#f5f2eb]/12 py-6 md:grid-cols-4">
          {STUDIO_METRICS.map((metric) => (
            <div key={metric.label}>
              <p className="font-display text-2xl font-medium tabular-nums text-[#f5f2eb] md:text-3xl">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-[#9e988e]">{metric.label}</p>
            </div>
          ))}
        </div>

        {/* Grid */}
        {visiblePhotos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="font-display text-2xl text-[#f5f2eb]">No saved photographs yet</p>
            <p className="mt-2 max-w-sm text-sm text-[#9e988e]">
              Tap the heart icon on any wedding photograph to build a personal shortlist for your
              inquiry.
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-5 rounded-sm bg-[#c9a66b] px-4 py-2 text-xs font-medium text-[#0c0b0e] hover:bg-[#d8b880] cursor-pointer"
            >
              Show All Photographs
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {visiblePhotos.map((photo) => {
              const originalIndex = photos.findIndex((p) => p.id === photo.id);
              const isSaved = favorites.includes(photo.id);
              const hasFailed = Boolean(failedIds[photo.id]);

              return (
                <article key={photo.id} className="group flex flex-col">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#151418]">
                    {hasFailed ? (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#23201c] to-[#121115] p-6 text-center">
                        <p className="font-display text-xl text-[#f5f2eb]">{photo.title}</p>
                        <p className="mt-1 text-xs text-[#9e988e]">{photo.location}</p>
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
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    )}

                    {/* Subtle action overlay on hover / always tappable on touch */}
                    <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleSave(photo.id)}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Remove ${photo.title} from shortlist` : `Save ${photo.title} to shortlist`}
                        className={`flex h-9 w-9 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
                          isSaved
                            ? 'border-[#c9a66b] bg-[#0c0b0e]/90 text-[#c9a66b]'
                            : 'border-[#f5f2eb]/22 bg-[#0c0b0e]/75 text-[#f5f2eb] hover:border-[#c9a66b]'
                        }`}
                      >
                        <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-[#9e988e]">
                        <span className="font-mono text-[#c9a66b]">{photo.index}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#c9c3b8]">{photo.eventType}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{photo.location}</span>
                      </p>
                      <h2 className="mt-1 truncate font-display text-2xl font-medium text-[#f5f2eb]">
                        {photo.title}
                      </h2>
                      <p className="text-xs text-[#b5afa5]">{photo.couple}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onInspectPhoto(originalIndex)}
                      className="text-xs font-medium text-[#f5f2eb] underline decoration-[#f5f2eb]/35 underline-offset-4 transition-colors hover:text-[#c9a66b] hover:decoration-[#c9a66b] cursor-pointer"
                    >
                      Inspect Print
                    </button>
                    {!isFallbackMode && (
                      <button
                        type="button"
                        onClick={() => onFocusIn3D(originalIndex)}
                        className="flex items-center gap-1 text-xs text-[#9e988e] transition-colors hover:text-[#f5f2eb] cursor-pointer"
                      >
                        <Eye size={13} />
                        <span>View in 3D</span>
                      </button>
                    )}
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
