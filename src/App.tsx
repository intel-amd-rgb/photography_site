import { useCallback, useEffect, useRef, useState } from 'react';
import { WEDDING_PHOTOS, type CelebrationEventType, type WeddingPhoto } from './data/weddings';
import {
  DEFAULT_FRAME_CONFIG,
  formatFrameConfigSummary,
  toggleFavoriteId,
  wrapIndex,
  type FrameConfig,
  type InquiryRecord,
} from './utils/galleryMath';
import { SCROLL_CHAPTERS } from './utils/scrollChoreography';
import { GalleryScene3D, type InteractionMode } from './components/GalleryScene3D';
import { ScrollChapters } from './components/ScrollChapters';
import { TopBar } from './components/TopBar';
import { BottomDock } from './components/BottomDock';
import { FrameStudioPanel } from './components/FrameStudioPanel';
import { PhotoLightbox } from './components/PhotoLightbox';
import { ArchiveDrawer } from './components/ArchiveDrawer';
import { StoriesDrawer } from './components/StoriesDrawer';
import { InquiryModal } from './components/InquiryModal';

const FAVORITES_KEY = 'atelier_solene_favorites_v1';
const INQUIRIES_KEY = 'atelier_solene_inquiries_v1';
const FRAME_CONFIG_KEY = 'atelier_solene_frame_config_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('scroll');
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [resetOrbitTrigger, setResetOrbitTrigger] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [frameStudioOpen, setFrameStudioOpen] = useState(false);

  const [activeOverlay, setActiveOverlay] = useState<'none' | 'stories' | 'archive' | 'inquire'>(
    'none'
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [inquiryNote, setInquiryNote] = useState('');
  const [inquiryEventType, setInquiryEventType] = useState<CelebrationEventType>('Wedding');

  const [favorites, setFavorites] = useState<string[]>(() =>
    readStoredJson<string[]>(FAVORITES_KEY, [])
  );
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(() =>
    readStoredJson<InquiryRecord[]>(INQUIRIES_KEY, [])
  );
  const [frameConfig, setFrameConfig] = useState<FrameConfig>(() =>
    readStoredJson<FrameConfig>(FRAME_CONFIG_KEY, DEFAULT_FRAME_CONFIG)
  );

  // Normalized scroll progress (0..1) held in a ref so scrolling never triggers 60Hz React re-renders
  const targetScrollProgressRef = useRef(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(INQUIRIES_KEY, JSON.stringify(inquiries));
    } catch {
      // ignore storage quota errors
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FRAME_CONFIG_KEY, JSON.stringify(frameConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [frameConfig]);

  useEffect(() => {
    document.body.dataset.overlay = activeOverlay;
  }, [activeOverlay]);

  // Prevent background page scrolling while exploring freely in 3D orbit or when modal/archive is open
  useEffect(() => {
    const lockScroll =
      interactionMode === 'orbit' || activeOverlay !== 'none' || lightboxIndex !== null;
    document.documentElement.style.overflow = lockScroll ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [interactionMode, activeOverlay, lightboxIndex]);

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => toggleFavoriteId(prev, id));
  }, []);

  const handleSubmitInquiry = useCallback((record: InquiryRecord) => {
    setInquiries((prev) => [record, ...prev]);
  }, []);

  const handleJumpToChapter = useCallback((chapterIndex: number) => {
    const safeIdx = Math.max(0, Math.min(SCROLL_CHAPTERS.length - 1, chapterIndex));
    setActiveOverlay('none');
    setInteractionMode('scroll');
    const el = document.getElementById(`chapter-${safeIdx}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      window.scrollTo({
        top: SCROLL_CHAPTERS[safeIdx].center * maxScroll,
        behavior: 'smooth',
      });
    }
  }, []);

  const handleStepChapter = useCallback(
    (delta: number) => {
      handleJumpToChapter(activeChapterIndex + delta);
    },
    [activeChapterIndex, handleJumpToChapter]
  );

  const handleToggleMode = useCallback(() => {
    setInteractionMode((prev) => (prev === 'scroll' ? 'orbit' : 'scroll'));
  }, []);

  const handleNavigate = useCallback(
    (section: 'gallery' | 'stories' | 'archive' | 'inquire') => {
      setLightboxIndex(null);
      setFrameStudioOpen(false);
      if (section === 'gallery') {
        setActiveOverlay('none');
      } else {
        setActiveOverlay(section);
      }
    },
    []
  );

  const handleFocusPhotoFromOverlay = useCallback(
    (photoIndex: number) => {
      handleJumpToChapter(photoIndex + 1);
    },
    [handleJumpToChapter]
  );

  const handleBookFromLightbox = useCallback((photo: WeddingPhoto) => {
    setLightboxIndex(null);
    setFrameStudioOpen(false);
    setInquiryEventType(photo.eventType);
    setInquiryNote(`Inspired by "${photo.title}" (${photo.eventType} · ${photo.location}). `);
    setActiveOverlay('inquire');
  }, []);

  const activeChapter = SCROLL_CHAPTERS[activeChapterIndex] ?? SCROLL_CHAPTERS[0];
  const chapterLabel =
    activeChapter.kind === 'intro'
      ? 'Arrival · Atelier Solène'
      : activeChapter.kind === 'finale'
        ? 'Finale · Reserve Your Date'
        : `${activeChapter.index} · ${WEDDING_PHOTOS[activeChapter.photoIndex ?? 0]?.title ?? ''}`;

  const activeNavSection = activeOverlay === 'none' ? 'gallery' : activeOverlay;
  const frameSummary = formatFrameConfigSummary(frameConfig);

  return (
    <main className="relative min-h-[100dvh] w-full bg-[#0c0b0e] text-[#f5f2eb]">
      {/* Fixed 3-Zone Obsidian & Gold Top Bar */}
      <TopBar
        lightingMood="gallery"
        activeSection={activeNavSection}
        savedCount={favorites.length}
        onNavigate={handleNavigate}
        onBookDate={() => {
          setInquiryEventType('Wedding');
          setInquiryNote('');
          setFrameStudioOpen(false);
          setActiveOverlay('inquire');
        }}
      />

      {/* Persistent Fixed Scroll-Choreographed 3D WebGL Stage */}
      {!webglUnavailable && (
        <GalleryScene3D
          photos={WEDDING_PHOTOS}
          frameConfig={frameConfig}
          interactionMode={interactionMode}
          targetScrollProgressRef={targetScrollProgressRef}
          resetOrbitTrigger={resetOrbitTrigger}
          onActiveChapterChange={setActiveChapterIndex}
          onSelectPhoto={(idx) => setLightboxIndex(idx)}
          onWebGLUnavailable={() => setWebglUnavailable(true)}
          onToggleMode={handleToggleMode}
        />
      )}

      {/* Native Scrollable Story Chapters (Arrival -> 01..10 -> Finale) */}
      {!webglUnavailable && (
        <ScrollChapters
          photos={WEDDING_PHOTOS}
          favorites={favorites}
          activeChapterIndex={activeChapterIndex}
          hiddenForOrbit={interactionMode === 'orbit' || activeOverlay !== 'none'}
          onJumpToChapter={handleJumpToChapter}
          onInspectPhoto={(idx) => setLightboxIndex(idx)}
          onToggleFavorite={handleToggleFavorite}
          onBookDate={() => {
            setInquiryEventType('Wedding');
            setInquiryNote('');
            setFrameStudioOpen(false);
            setActiveOverlay('inquire');
          }}
          onExplore3D={() => setInteractionMode('orbit')}
        />
      )}

      {/* Live 3D Frame & Mat Customizer Panel */}
      {!webglUnavailable && activeOverlay === 'none' && lightboxIndex === null && frameStudioOpen && (
        <FrameStudioPanel
          config={frameConfig}
          onChange={setFrameConfig}
          onClose={() => setFrameStudioOpen(false)}
        />
      )}

      {/* Sleek Bottom Control Bar (Explore in 3D / Frame Studio / Step / Archive) */}
      {!webglUnavailable && activeOverlay === 'none' && (
        <BottomDock
          interactionMode={interactionMode}
          frameStudioOpen={frameStudioOpen}
          activeChapterIndex={activeChapterIndex}
          totalChapters={SCROLL_CHAPTERS.length}
          chapterLabel={chapterLabel}
          onToggleMode={handleToggleMode}
          onToggleFrameStudio={() => setFrameStudioOpen((prev) => !prev)}
          onStepChapter={handleStepChapter}
          onResetOrbit={() => setResetOrbitTrigger((n) => n + 1)}
          onOpenArchive={() => {
            setFrameStudioOpen(false);
            setActiveOverlay('archive');
          }}
        />
      )}

      {/* Stories Index Side Drawer */}
      {activeOverlay === 'stories' && (
        <StoriesDrawer
          photos={WEDDING_PHOTOS}
          onClose={() => setActiveOverlay('none')}
          onSelectStory={handleFocusPhotoFromOverlay}
        />
      )}

      {/* Full Grid Archive (with Weddings, Engagements, Birthdays & Saved filters) */}
      {(activeOverlay === 'archive' || webglUnavailable) && (
        <ArchiveDrawer
          photos={WEDDING_PHOTOS}
          favorites={favorites}
          isFallbackMode={webglUnavailable}
          onClose={() => setActiveOverlay('none')}
          onToggleSave={handleToggleFavorite}
          onInspectPhoto={(index) => setLightboxIndex(index)}
          onFocusIn3D={handleFocusPhotoFromOverlay}
        />
      )}

      {/* Fullscreen Photograph Lightbox with Live Custom Frame Preview */}
      {lightboxIndex !== null && (
        <PhotoLightbox
          photo={WEDDING_PHOTOS[lightboxIndex]}
          frameConfig={frameConfig}
          isSaved={favorites.includes(WEDDING_PHOTOS[lightboxIndex].id)}
          totalCount={WEDDING_PHOTOS.length}
          currentIndex={lightboxIndex}
          onFrameConfigChange={setFrameConfig}
          onClose={() => setLightboxIndex(null)}
          onPrev={() =>
            setLightboxIndex((prev) => wrapIndex((prev ?? 0) - 1, WEDDING_PHOTOS.length))
          }
          onNext={() =>
            setLightboxIndex((prev) => wrapIndex((prev ?? 0) + 1, WEDDING_PHOTOS.length))
          }
          onToggleSave={handleToggleFavorite}
          onBookSimilar={handleBookFromLightbox}
        />
      )}

      {/* Event-Aware Booking Inquiry Modal */}
      {activeOverlay === 'inquire' && (
        <InquiryModal
          initialNote={inquiryNote}
          initialEventType={inquiryEventType}
          framePresetSummary={frameSummary}
          savedInquiries={inquiries}
          onClose={() => setActiveOverlay('none')}
          onSubmitInquiry={handleSubmitInquiry}
        />
      )}
    </main>
  );
}
