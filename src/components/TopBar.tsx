import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { LightingMood } from '../utils/galleryMath';

interface TopBarProps {
  lightingMood: LightingMood;
  activeSection: 'gallery' | 'stories' | 'archive' | 'inquire';
  savedCount: number;
  onNavigate: (section: 'gallery' | 'stories' | 'archive' | 'inquire') => void;
  onBookDate: () => void;
}

export function TopBar({
  lightingMood,
  activeSection,
  savedCount,
  onNavigate,
  onBookDate,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLight = lightingMood === 'daylight';

  const navItems: { id: 'gallery' | 'stories' | 'archive' | 'inquire'; label: string }[] = [
    { id: 'gallery', label: 'Gallery' },
    { id: 'stories', label: 'Stories' },
    { id: 'archive', label: savedCount > 0 ? `Archive (${savedCount})` : 'Archive' },
    { id: 'inquire', label: 'Inquire' },
  ];

  const handleSelect = (id: 'gallery' | 'stories' | 'archive' | 'inquire') => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-30 border-b transition-colors duration-200 ${
        isLight
          ? 'bg-[#e7e2d9]/92 text-[#161518] border-[#161518]/12'
          : 'bg-[#0c0b0e]/88 text-[#f5f2eb] border-[#f5f2eb]/12'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-5 md:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('gallery')}
          className="font-display text-2xl font-medium tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
        >
          Atelier Solène
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  isLight
                    ? isActive
                      ? 'text-[#161518] font-medium'
                      : 'text-[#4e4a44] hover:text-[#161518]'
                    : isActive
                      ? 'text-[#f5f2eb] font-medium'
                      : 'text-[#a8a298] hover:text-[#f5f2eb]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className={`absolute left-0 right-0 -bottom-[2px] h-[1.5px] ${
                      isLight ? 'bg-[#8f6f36]' : 'bg-[#c9a66b]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action + compact mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookDate}
            className={`rounded-sm px-4 py-2 text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
              isLight
                ? 'bg-[#161518] text-[#f5f2eb] hover:bg-[#2c2a30]'
                : 'bg-[#c9a66b] text-[#0c0b0e] hover:bg-[#d8b880]'
            }`}
          >
            Book Date
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`flex h-10 w-10 items-center justify-center rounded-sm border md:hidden cursor-pointer ${
              isLight
                ? 'border-[#161518]/18 text-[#161518]'
                : 'border-[#f5f2eb]/18 text-[#f5f2eb]'
            }`}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className={`border-t px-5 py-3 md:hidden ${
            isLight
              ? 'bg-[#e7e2d9] border-[#161518]/12'
              : 'bg-[#121115] border-[#f5f2eb]/12'
          }`}
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex h-11 items-center justify-between px-2 text-left text-sm cursor-pointer ${
                  isLight
                    ? activeSection === item.id
                      ? 'text-[#161518] font-medium'
                      : 'text-[#4e4a44]'
                    : activeSection === item.id
                      ? 'text-[#c9a66b] font-medium'
                      : 'text-[#c2bbb0]'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
