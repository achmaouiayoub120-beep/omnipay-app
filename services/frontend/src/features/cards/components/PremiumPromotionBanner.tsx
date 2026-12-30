import { Gift } from '@phosphor-icons/react';
import { CardDTO } from '../cards.types';
import { BankCard3D } from './BankCard3D';
import { useI18n } from '@/shared/i18n/i18n.store';
import logoImg from '@/assets/logo.png';

export interface PremiumPromotionBannerProps {
  card: CardDTO;
  onDiscover: () => void;
}

export function PremiumPromotionBanner({ card, onDiscover }: PremiumPromotionBannerProps) {
  const { t } = useI18n();

  return (
    <div
      className="relative rounded-2xl overflow-hidden border border-[#C5A15A]/45 p-6 text-[#FFF8E8] shadow-[0_22px_42px_-12px_rgba(32,24,10,0.5)] flex items-center justify-between gap-4 min-h-[192px]"
      style={{
        background:
          'linear-gradient(128deg, #17130D 0%, #342614 48%, #7C5C27 84%, #C5A15A 100%)',
      }}
    >
      {/* Golden Silk Waves SVG */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
      >
        <path
          d="M120,200 C190,125 270,55 420,22 L420,200 Z"
          fill="rgba(235, 215, 182, 0.16)"
        />
        <path
          d="M65,200 C165,128 265,68 420,38"
          fill="none"
          stroke="rgba(255, 242, 210, 0.45)"
          strokeWidth="1.4"
        />
      </svg>

      {/* Left Promotional Copy */}
      <div className="relative z-10 space-y-3 max-w-[260px]">
        <div className="flex items-center gap-2.5 flex-wrap">
          <img
            src={logoImg}
            alt="OmniPay"
            className="h-8 w-auto object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]"
          />
          <span className="px-2.5 py-0.5 rounded-full border border-[#F5E6C4]/45 bg-[#C5A15A]/25 text-[11px] font-semibold uppercase tracking-wider text-[#FFF8E8]">
            Premium
          </span>
        </div>
        <p className="caption-4 text-[#EEDCB8]/95 leading-snug">
          {t(
            'Profitez de plafonds plus élevés, d’avantages exclusifs et d’une carte en or.',
            'Unlock higher limits, exclusive concierge privileges, and a 24K gold reserve card.'
          )}
        </p>
        <button
          type="button"
          onClick={onDiscover}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#F5E6C4]/55 bg-black/30 hover:bg-[#C5A15A]/25 caption-4 font-semibold text-[#FFF9EC] transition-colors cursor-pointer"
        >
          <span>{t('Découvrir les avantages →', 'Explore benefits →')}</span>
        </button>
      </div>

      {/* Right Visual: Tilted Champagne-Gold Card + Luxury Gift Box */}
      <div className="relative z-10 hidden sm:flex items-end shrink-0 pr-2">
        <div className="w-[185px] transform -rotate-6 shadow-elevation-3">
          <BankCard3D
            card={{
              ...card,
              surfaceVariant: 'champagne-gold',
              network: 'VISA',
            }}
            compact
          />
        </div>
        <div
          aria-hidden="true"
          className="relative -ml-10 -mb-2 h-14 w-14 rounded-2xl border border-[#FFF2D2]/70 flex items-center justify-center shadow-elevation-3"
          style={{
            background: 'linear-gradient(135deg, #EEDCB8 0%, #B4893D 55%, #6A4E1A 100%)',
          }}
        >
          <Gift className="h-8 w-8 text-[#2A1F0D]" weight="fill" />
        </div>
      </div>
    </div>
  );
}
