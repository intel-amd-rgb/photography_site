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
import { MinimalHeader } from './components/MinimalHeader';
import { MenuOverlay } from './components/MenuOverlay';
import { BottomDock } from './components/BottomDock';
import { FrameStudioPanel } from './components/FrameStudioPanel';
import { PhotoLightbox } from './components/PhotoLightbox';
import { ArchiveDrawer } from './components/ArchiveDrawer';
import { InquiryModal } from './components/InquiryModal';

const FAVORITES_KEY = 'atelier_solene_favorites_v1';
const INQUIRIES_KEY = 'atelier_solene_inquiries_v1';
const FRAME_CONFIG_KEY = 'atelier_solene_frame_config_v2';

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [monochrome, setMonochrome] = useState(true);

  const [activeOverlay, setActiveOverlay] = useState<'none' | 'archive' | 'inquire'>('none');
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
    const lockScroll =
      interactionMode === 'orbit' ||
      menuOpen ||
      activeOverlay !== 'none' ||
      lightboxIndex !== null;
    document.documentElement.style.overflow = lockScroll ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [interactionMode, menuOpen, activeOverlay, lightboxIndex]);

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => toggleFavoriteId(prev, id));
  }, []);

  const handleSubmitInquiry = useCallback((record: InquiryRecord) => {
    setInquiries((prev) => [record, ...prev]);
  }, []);

  const handleJumpToChapter = useCallback((chapterIndex: number) => {
    const safeIdx = Math.max(0, Math.min(SCROLL_CHAPTERS.length - 1, chapterIndex));
    setActiveOverlay('none');
    setMenuOpen(false);
    setFrameStudioOpen(false);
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
    setMenuOpen(false);
    setInteractionMode((prev) => (prev === 'scroll' ? 'orbit' : 'scroll'));
  }, []);

  const handleBookFromLightbox = useCallback((photo: WeddingPhoto) => {
    setLightboxIndex(null);
    setFrameStudioOpen(false);
    setMenuOpen(false);
    setInquiryEventType(photo.eventType);
    setInquiryNote(`Inspired by "${photo.title}" (${photo.eventType} · ${photo.location}). `);
    setActiveOverlay('inquire');
  }, []);

  const activeChapter = SCROLL_CHAPTERS[activeChapterIndex] ?? SCROLL_CHAPTERS[0];
  const chapterLabel =
    activeChapter.kind === 'intro'
      ? 'Arrival · Atelier Solène'
      : activeChapter.kind === 'finale'
        ? 'Contact · Dear Atelier Solène,'
        : `${activeChapter.index} · ${WEDDING_PHOTOS[activeChapter.photoIndex ?? 0]?.title ?? ''}`;

  const frameSummary = formatFrameConfigSummary(frameConfig);

  return (
    <main className="relative min-h-[100dvh] w-full bg-[#f6f6f4] text-[#0a0a0a]">
      {/* Danilo & Sharon Minimal Header (Wordmark + MENU only) */}
      <MinimalHeader
        menuOpen={menuOpen}
        onLogoClick={() => handleJumpToChapter(0)}
        onToggleMenu={() => {
          setFrameStudioOpen(false);
          setActiveOverlay('none');
          setMenuOpen((prev) => !prev);
        }}
      />

      {/* Fullscreen MENU Drawer */}
      {menuOpen && (
        <MenuOverlay
          photos={WEDDING_PHOTOS}
          savedCount={favorites.length}
          onClose={() => setMenuOpen(false)}
          onJumpToChapter={handleJumpToChapter}
          onOpenArchive={() => setActiveOverlay('archive')}
          onOpenFrameStudio={() => setFrameStudioOpen(true)}
          onOpenInquiry={() => {
            setInquiryEventType('Wedding');
            setInquiryNote('');
            setActiveOverlay('inquire');
          }}
          onToggleOrbit={() => setInteractionMode('orbit')}
        />
      )}

      {/* Persistent Pure White & Jet Black 3D WebGL Scroll Stage */}
      {!webglUnavailable && (
        <GalleryScene3D
          photos={WEDDING_PHOTOS}
          frameConfig={frameConfig}
          monochrome={monochrome}
          interactionMode={interactionMode}
          targetScrollProgressRef={targetScrollProgressRef}
          resetOrbitTrigger={resetOrbitTrigger}
          onActiveChapterChange={setActiveChapterIndex}
          onSelectPhoto={(idx) => setLightboxIndex(idx)}
          onWebGLUnavailable={() => setWebglUnavailable(true)}
          onToggleMode={handleToggleMode}
        />
      )}

      {/* Danilo & Sharon Minimal Typography Floating Over the 3D Journey */}
      {!webglUnavailable && (
        <ScrollChapters
          photos={WEDDING_PHOTOS}
          favorites={favorites}
          activeChapterIndex={activeChapterIndex}
          hiddenForOrbit={interactionMode === 'orbit' || menuOpen || activeOverlay !== 'none'}
          onJumpToChapter={handleJumpToChapter}
          onInspectPhoto={(idx) => setLightboxIndex(idx)}
          onToggleFavorite={handleToggleFavorite}
          onBookDate={() => {
            setInquiryEventType('Wedding');
            setInquiryNote('');
            setFrameStudioOpen(false);
            setActiveOverlay('inquire');
          }}
          onExplore3D={() => {
            setMenuOpen(false);
            setInteractionMode('orbit');
          }}
        />
      )}

      {/* Live Frame & Mat Studio Customizer */}
      {!webglUnavailable && !menuOpen && activeOverlay === 'none' && lightboxIndex === null && frameStudioOpen && (
        <FrameStudioPanel
          config={frameConfig}
          onChange={setFrameConfig}
          onClose={() => setFrameStudioOpen(false)}
        />
      )}

      {/* Minimal White & Black Bottom 3D Control Dock */}
      {!webglUnavailable && !menuOpen && activeOverlay === 'none' && (
        <BottomDock
          interactionMode={interactionMode}
          frameStudioOpen={frameStudioOpen}
          monochrome={monochrome}
          activeChapterIndex={activeChapterIndex}
          totalChapters={SCROLL_CHAPTERS.length}
          chapterLabel={chapterLabel}
          onToggleMode={handleToggleMode}
          onToggleFrameStudio={() => setFrameStudioOpen((prev) => !prev)}
          onToggleMonochrome={() => setMonochrome((prev) => !prev)}
          onStepChapter={handleStepChapter}
          onResetOrbit={() => setResetOrbitTrigger((n) => n + 1)}
          onOpenArchive={() => {
            setFrameStudioOpen(false);
            setActiveOverlay('archive');
          }}
        />
      )}

      {/* Full Grid Archive Drawer */}
      {(activeOverlay === 'archive' || webglUnavailable) && (
        <ArchiveDrawer
          photos={WEDDING_PHOTOS}
          favorites={favorites}
          monochrome={monochrome}
          onClose={() => setActiveOverlay('none')}
          onToggleSave={handleToggleFavorite}
          onInspectPhoto={(index) => setLightboxIndex(index)}
          onOpen3DGallery={() => {
            setActiveOverlay('none');
            setInteractionMode('orbit');
          }}
        />
      )}

      {/* Fullscreen Photograph Lightbox with Live Frame & B&W Preview */}
      {lightboxIndex !== null && (
        <PhotoLightbox
          photo={WEDDING_PHOTOS[lightboxIndex]}
          frameConfig={frameConfig}
          monochrome={monochrome}
          isSaved={favorites.includes(WEDDING_PHOTOS[lightboxIndex].id)}
          totalCount={WEDDING_PHOTOS.length}
          currentIndex={lightboxIndex}
          onFrameConfigChange={setFrameConfig}
          onToggleMonochrome={setMonochrome}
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

      {/* Danilo & Sharon "Dear Atelier Solène," Inquiry Modal */}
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
