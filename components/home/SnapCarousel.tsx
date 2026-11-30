'use client';

import { useRef, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function SnapCarousel({
  children,
  ariaLabel,
  prevLabel,
  nextLabel,
  showControls = true,
}: {
  children: ReactNode;
  ariaLabel: string;
  prevLabel: string;
  nextLabel: string;
  showControls?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollCards(direction: 'prev' | 'next') {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(280, Math.round(track.clientWidth * 0.85));
    track.scrollBy({
      left: direction === 'next' ? -step : step,
      behavior: 'smooth',
    });
  }

  return (
    <div>
      <div
        ref={trackRef}
        className="snap-carousel-track"
        role="region"
        aria-label={ariaLabel}
      >
        {children}
      </div>

      {showControls && (
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => scrollCards('prev')}
            className="header-icon-button inline-flex min-h-10 min-w-10"
            aria-label={prevLabel}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollCards('next')}
            className="header-icon-button inline-flex min-h-10 min-w-10"
            aria-label={nextLabel}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
