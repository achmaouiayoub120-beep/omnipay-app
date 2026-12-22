import React from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useI18n } from '@/shared/i18n/i18n.store';

export interface CarouselControlsProps {
  onPrev: () => void;
  onNext: () => void;
  children: React.ReactNode;
}

export function CarouselControls({ onPrev, onNext, children }: CarouselControlsProps) {
  const { t } = useI18n();

  return (
    <div className="relative flex items-center justify-between gap-2 sm:gap-4 px-1 sm:px-4">
      <button
        type="button"
        onClick={onPrev}
        aria-label={t('Carte précédente', 'Previous card')}
        className="h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-obsidian-900/95 border border-[#C5A15A]/35 text-platinum-50 shadow-elevation-2 flex items-center justify-center hover:border-gold-400 hover:bg-gold-400/15 hover:text-gold-400 active:scale-95 transition-all cursor-pointer z-40 shrink-0"
      >
        <CaretLeft className="h-4 w-4 sm:h-5 sm:w-5" weight="bold" />
      </button>

      {children}

      <button
        type="button"
        onClick={onNext}
        aria-label={t('Carte suivante', 'Next card')}
        className="h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-obsidian-900/95 border border-[#C5A15A]/35 text-platinum-50 shadow-elevation-2 flex items-center justify-center hover:border-gold-400 hover:bg-gold-400/15 hover:text-gold-400 active:scale-95 transition-all cursor-pointer z-40 shrink-0"
      >
        <CaretRight className="h-4 w-4 sm:h-5 sm:w-5" weight="bold" />
      </button>
    </div>
  );
}
