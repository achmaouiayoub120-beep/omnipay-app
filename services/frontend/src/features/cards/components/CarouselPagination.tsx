import { CardDTO } from '../cards.types';
import { useI18n } from '@/shared/i18n/i18n.store';

export interface CarouselPaginationProps {
  cards: CardDTO[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export function CarouselPagination({ cards, activeIndex, onSelect }: CarouselPaginationProps) {
  const { t } = useI18n();

  return (
    <div
      role="tablist"
      aria-label={t('Sélection de carte', 'Card selection')}
      className="flex items-center justify-center gap-2 pt-2 z-30 relative"
    >
      {cards.map((card, idx) => {
        const isActive = idx === activeIndex;
        return (
          <button
            key={card.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`${card.tierLabel || card.type} •••• ${card.lastFour}`}
            onClick={() => onSelect(idx)}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              isActive
                ? 'w-7 bg-[#94702D] shadow-[0_0_8px_rgba(197,161,90,0.45)]'
                : 'w-2 bg-[#C5A15A]/35 hover:bg-[#C5A15A]/65'
            }`}
          />
        );
      })}
    </div>
  );
}
