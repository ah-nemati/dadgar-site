import Link from '@/components/NoPrefetchLink';
import { ArrowLeft } from 'lucide-react';
import type { PracticeArea } from '@/types/content';
import { PRACTICE_AREA_ICONS } from '@/lib/icons';
import SnapCarousel from './SnapCarousel';

export default function PracticeAreaSwiper({ areas }: { areas: PracticeArea[] }) {
  return (
    <SnapCarousel
      ariaLabel="حوزه‌های تخصصی دفتر وکالت"
      prevLabel="حوزه‌های قبلی"
      nextLabel="حوزه‌های بعدی"
      showControls={areas.length > 1}
    >
      {areas.map((area, index) => {
        const Icon = PRACTICE_AREA_ICONS[area.icon];
        return (
          <div key={area.slug} className="snap-carousel-slide h-full">
            <Link
              href={`/practice-areas/${area.slug}`}
              className="blue-service-card group flex h-full flex-col p-6 md:p-7"
            >
              <div className="flex items-start justify-between gap-5">
                <span className="blue-icon-box">
                  <Icon size={21} aria-hidden="true" />
                </span>
                <span className="blue-index">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="mt-6 text-lg font-extrabold text-foreground">{area.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-7 text-muted-foreground">{area.shortDesc}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary">
                جزئیات خدمت{' '}
                <ArrowLeft
                  size={14}
                  className="transition-transform group-hover:-translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>
        );
      })}
    </SnapCarousel>
  );
}
