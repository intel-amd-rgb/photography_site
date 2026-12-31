interface MinimalHeaderProps {
  menuOpen: boolean;
  onLogoClick: () => void;
  onToggleMenu: () => void;
}

/**
 * Ultra-minimal Danilo & Sharon inspired header:
 * pure white transparency, wide-tracked left wordmark, right MENU trigger only.
 */
export function MinimalHeader({ menuOpen, onLogoClick, onToggleMenu }: MinimalHeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between px-6 md:px-12 pointer-events-none">
      <button
        type="button"
        onClick={onLogoClick}
        className="pointer-events-auto font-sans text-[12px] font-medium tracking-[0.24em] text-[#0a0a0a] uppercase whitespace-nowrap cursor-pointer"
      >
        Atelier Solène
      </button>

      <button
        type="button"
        onClick={onToggleMenu}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        className="pointer-events-auto font-sans text-[12px] font-medium tracking-[0.24em] text-[#0a0a0a] uppercase whitespace-nowrap border-b border-transparent pb-0.5 transition-colors hover:border-[#0a0a0a] cursor-pointer"
      >
        {menuOpen ? 'CLOSE' : 'MENU'}
      </button>
    </header>
  );
}
