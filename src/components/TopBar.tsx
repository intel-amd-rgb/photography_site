import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface TopBarProps {
  savedCount: number;
  onJumpToSection: (sectionId: string) => void;
  onOpenArchive: () => void;
  onInquire: () => void;
}

export function TopBar({ savedCount, onJumpToSection, onOpenArchive, onInquire }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: { label: string; action: () => void }[] = [
    { label: 'Stories', action: () => onJumpToSection('stories') },
    { label: 'Portfolio', action: () => onJumpToSection('portfolio') },
    { label: 'Services', action: () => onJumpToSection('services') },
    { label: 'About', action: () => onJumpToSection('about') },
    {
      label: savedCount > 0 ? `Saved (${savedCount})` : 'Archive',
      action: onOpenArchive,
    },
  ];

  const handleSelect = (fn: () => void) => {
    setMobileOpen(false);
    fn();
  };

  return (
    <header
      className={`sticky top-0 left-0 right-0 z-30 border-b transition-colors duration-200 ${
        scrolled
          ? 'bg-white border-[#e4e4e0]'
          : 'bg-white border-[#ecece8]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-5 md:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}
          className="font-display text-[25px] font-medium tracking-[-0.015em] text-[#0a0a0a] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Atelier Solène
        </button>

        {/* Zone 2: Clean single-line editorial navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-[13px] text-[#52524e]">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleSelect(item.action)}
              className="group relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#0a0a0a] cursor-pointer"
            >
              <span>{item.label}</span>
              <span className="absolute left-0 right-0 bottom-0 h-[1px] origin-left scale-x-0 bg-[#0a0a0a] transition-transform duration-200 group-hover:scale-x-100" />
            </button>
          ))}
        </nav>

        {/* Zone 3: Single crisp primary action + mobile menu button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect(onInquire)}
            className="h-9 bg-[#0a0a0a] px-4 text-xs font-medium tracking-wide text-white transition-colors hover:bg-[#2a2a28] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Inquire
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center border border-[#d8d8d3] text-[#0a0a0a] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav aria-label="Mobile" className="border-t border-[#e4e4e0] bg-white px-5 py-3 md:hidden">
          <div className="flex flex-col divide-y divide-[#f0f0ec]">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSelect(item.action)}
                className="flex h-12 items-center justify-between text-left text-sm text-[#0a0a0a] cursor-pointer"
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
