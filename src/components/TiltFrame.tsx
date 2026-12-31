import { useRef, type ReactNode, type PointerEvent } from 'react';

interface TiltFrameProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
}

/**
 * Lightweight GPU-composited 3D tilt wrapper giving fine-art editorial frames
 * tactile depth on pointer devices while honoring prefers-reduced-motion.
 */
export function TiltFrame({ children, className = '', maxTiltDeg = 4 }: TiltFrameProps) {
  const innerRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = innerRef.current;
    if (!el || e.pointerType === 'touch') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = px * maxTiltDeg * 2;
    const rotateX = -py * maxTiltDeg * 2;
    el.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
  };

  const handleLeave = () => {
    const el = innerRef.current;
    if (!el) return;
    el.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
  };

  return (
    <div
      className={`editorial-tilt-stage ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div ref={innerRef} className="editorial-tilt-card h-full w-full">
        {children}
      </div>
    </div>
  );
}
