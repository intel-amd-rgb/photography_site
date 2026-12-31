import { useState } from 'react';
import { Eye, Heart, X } from 'lucide-react';
import { STUDIO_METRICS, type WeddingPhoto } from '../data/weddings';
import { filterPhotosByCollection, type CollectionFilter } from '../utils/galleryMath';

interface ArchiveDrawerProps {
  photos: WeddingPhoto[];
  favorites: string[];
  monochrome: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onInspectPhoto: (index: number) => void;
  onOpen3DGallery: () => void;
}

export function ArchiveDrawer({
  photos,
  favorites,
  monochrome,
  onClose,
  onToggleSave,
  onInspectPhoto,
  onOpen3DGallery,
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
      aria-modal="true"
      aria-label="Celebration photography archive"
      className="thin-scroll fixed inset-0 z-40 overflow-y-auto bg-white"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-8 md:px-10 md:py-12">
        <div className="flex flex-col justify-between gap-6 border-b border-[#e4e4e0] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs text-[#666662]">Weddings · Engagements · Birthday Parties</p>
            <h1 className="mt-2 font-display text-4xl font-medium italic tracking-tight text-[#0a0a0a] md:text-5xl">
              Complete Archive
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#52524e]">
              Browse every celebration frame, curate your shortlist, or step inside our white
              museum 3D gallery room.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div
              className="flex flex-wrap items-center gap-1 border border-[#d8d8d3] bg-[#f8f8f6] p-1"
              role="group"
              aria-label="Filter photographs by celebration"
            >
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    filter === tab.id
                      ? 'bg-[#0a0a0a] text-white'
                      : 'text-[#52524e] hover:text-[#0a0a0a]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close archive"
              className="flex h-10 items-center gap-1.5 border border-[#0a0a0a] px-3.5 text-xs font-medium text-[#0a0a0a] transition-colors hover:bg-[#0a0a0a] hover:text-white whitespace-nowrap cursor-pointer"
            >
              <X size={15} />
              <span>Close</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 border-b border-[#e4e4e0] py-6 md:grid-cols-4">
          {STUDIO_METRICS.map((metric) => (
            <div key={metric.label}>
              <p className="font-display text-2xl font-medium tabular-nums text-[#0a0a0a] md:text-3xl">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-[#666662]">{metric.label}</p>
            </div>
          ))}
        </div>

        {visiblePhotos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="font-display text-3xl italic text-[#0a0a0a]">No saved photographs yet</p>
            <p className="mt-2 max-w-sm text-sm text-[#666662]">
              Tap the heart icon on any photograph to build a personal shortlist for your inquiry.
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-5 bg-[#0a0a0a] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#2a2a28] cursor-pointer"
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
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f2f2ef]">
                    {hasFailed ? (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                        <p className="font-display text-xl italic text-[#0a0a0a]">{photo.title}</p>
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
                        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                          monochrome ? 'grayscale contrast-[1.08]' : ''
                        }`}
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleSave(photo.id)}
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved
                          ? `Remove ${photo.title} from shortlist`
                          : `Save ${photo.title} to shortlist`
                      }
                      className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center border transition-colors cursor-pointer ${
                        isSaved
                          ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                          : 'border-white/75 bg-white/90 text-[#0a0a0a] hover:border-[#0a0a0a]'
                      }`}
                    >
                      <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="mt-3.5">
                    <p className="text-xs text-[#666662]">
                      <span className="font-mono text-[#0a0a0a]">{photo.index}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{photo.eventType}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{photo.location}</span>
                    </p>
                    <h2 className="mt-1 truncate font-display text-2xl font-medium italic text-[#0a0a0a]">
                      {photo.title}
                    </h2>
                    <p className="text-xs text-[#666662]">{photo.couple}</p>
                  </div>

                  <div className="mt-3 flex items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => onInspectPhoto(originalIndex)}
                      className="text-xs font-medium text-[#0a0a0a] underline decoration-[#0a0a0a]/35 underline-offset-4 hover:decoration-[#0a0a0a] cursor-pointer"
                    >
                      Inspect Print
                    </button>
                    <button
                      type="button"
                      onClick={onOpen3DGallery}
                      className="flex items-center gap-1 text-xs text-[#666662] transition-colors hover:text-[#0a0a0a] cursor-pointer"
                    >
                      <Eye size={13} />
                      <span>Open 3D Gallery</span>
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
