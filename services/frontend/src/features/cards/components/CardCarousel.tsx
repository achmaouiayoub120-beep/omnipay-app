import React, { useCallback } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { CardDTO } from '../cards.types';
import { BankCard3D } from './BankCard3D';
import { CarouselControls } from './CarouselControls';
import { CarouselPagination } from './CarouselPagination';
import { useI18n } from '@/shared/i18n/i18n.store';

export interface CardCarouselProps {
  cards: CardDTO[];
  activeIndex: number;
  revealedCardId: string | null;
  onSelectIndex: (nextIndex: number) => void;
}

function getCircularOffset(index: number, activeIndex: number, length: number): number {
  if (length <= 1) return 0;
  let diff = index - activeIndex;
  const half = Math.floor(length / 2);
  if (diff > half) diff -= length;
  if (diff < -half) diff += length;
  return diff;
}

export function CardCarousel({
  cards,
  activeIndex,
  revealedCardId,
  onSelectIndex,
}: CardCarouselProps) {
  const { t } = useI18n();
  const total = cards.length;

  const goPrev = useCallback(() => {
    if (total === 0) return;
    onSelectIndex((activeIndex - 1 + total) % total);
  }, [activeIndex, total, onSelectIndex]);

  const goNext = useCallback(() => {
    if (total === 0) return;
    onSelectIndex((activeIndex + 1) % total);
  }, [activeIndex, total, onSelectIndex]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -45 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const activeCard = cards[activeIndex];
  const isFrozen = activeCard?.isFrozen;

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label={t('Carrousel 3D des cartes bancaires', '3D Bank Card Carousel')}
      className="relative w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-2xl py-2"
    >
      {/* Active Status Pill Centered Above Stage */}
      {activeCard && (
        <div className="flex justify-center mb-3 relative z-30">
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full caption-4 font-semibold border shadow-sm backdrop-blur-sm ${
              isFrozen
                ? 'bg-crimson-500/15 border-crimson-500/35 text-crimson-500'
                : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-500'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${isFrozen ? 'bg-crimson-500' : 'bg-emerald-500'}`} />
            <span>{isFrozen ? t('Carte Gelée', 'Frozen Card') : t('Carte Active', 'Active Card')}</span>
          </span>
        </div>
      )}

      {/* Stage Area: Controls + True 3D Overlapping Perspective Cards + Concentric Circular Podium */}
      <CarouselControls onPrev={goPrev} onNext={goNext}>
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={handleDragEnd}
          className="relative flex-1 h-[220px] sm:h-[245px] flex items-center justify-center cursor-grab active:cursor-grabbing"
          style={{ perspective: '1450px' }}
        >
          {/* Ambient radial golden aura behind center card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[220px] rounded-full blur-2xl opacity-75"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(235,215,182,0.55) 0%, rgba(197,161,90,0.25) 45%, transparent 72%)',
            }}
          />

          {/* Illuminated Concentric Circular 3D Gold Display Podium */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[92%] max-w-[600px] h-14 flex items-center justify-center z-0"
          >
            <div
              className="w-full h-12 rounded-[100%] border border-[#DFC081]/80 shadow-[0_6px_28px_rgba(197,161,90,0.38),inset_0_2px_12px_rgba(255,247,226,0.55)]"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(245,230,196,0.35) 0%, rgba(197,161,90,0.16) 62%, rgba(148,112,45,0.28) 100%)',
              }}
            />
            <div
              className="absolute w-[74%] h-8 rounded-[100%] border border-[#FFF5D8]/75 shadow-[inset_0_1px_6px_rgba(255,250,235,0.65)]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(148,112,45,0.18) 0%, rgba(245,230,196,0.45) 50%, rgba(148,112,45,0.18) 100%)',
              }}
            />
          </div>

          {/* 3 Simultaneous Animated Cards (Left, Center Foreground, Right) */}
          {cards.map((card, idx) => {
            const offset = getCircularOffset(idx, activeIndex, total);
            const isCenter = offset === 0;
            const isVisibleSlot = Math.abs(offset) <= 1;
            const translateX = offset === -1 ? -195 : offset === 1 ? 195 : 0;
            const rotateY = offset === -1 ? 18 : offset === 1 ? -18 : 0;
            const scale = isCenter ? 1.04 : isVisibleSlot ? 0.78 : 0.62;
            const translateY = isCenter ? -14 : 6;
            const zIndex = isCenter ? 30 : isVisibleSlot ? 15 : 5;
            const opacity = isCenter ? 1 : isVisibleSlot ? 0.92 : 0;

            return (
              <motion.div
                key={card.id}
                initial={false}
                animate={{
                  x: translateX,
                  y: translateY,
                  scale,
                  rotateY,
                  opacity,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 26,
                  mass: 0.9,
                }}
                onClick={() => !isCenter && onSelectIndex(idx)}
                style={{
                  zIndex,
                  transformStyle: 'preserve-3d',
                }}
                className={`absolute w-[235px] sm:w-[295px] ${
                  isCenter ? 'pointer-events-auto' : 'hidden sm:block cursor-pointer'
                }`}
              >
                <BankCard3D
                  card={card}
                  isActive={isCenter}
                  isRevealed={revealedCardId === card.id}
                />
              </motion.div>
            );
          })}
        </motion.div>
      </CarouselControls>

      {/* Pagination Dots / Elongated Gold Pill Below Podium */}
      <CarouselPagination cards={cards} activeIndex={activeIndex} onSelect={onSelectIndex} />
    </div>
  );
}
