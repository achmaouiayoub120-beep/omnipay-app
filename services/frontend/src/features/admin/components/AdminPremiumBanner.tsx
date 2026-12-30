import logoImg from '@/assets/logo.png';
import { ArrowRight } from '@phosphor-icons/react';

export interface AdminPremiumBannerProps {
  badgeText?: string;
  subtitle: string;
  ctaLabel: string;
  artworkSrc: string;
  artworkAlt?: string;
  onAction: () => void;
  className?: string;
}

export function AdminPremiumBanner({
  badgeText = 'Admin Pro',
  subtitle,
  ctaLabel,
  artworkSrc,
  artworkAlt = '',
  onAction,
  className = '',
}: AdminPremiumBannerProps) {
  return (
    <div
      className={`relative rounded-2xl overflow-hidden border border-[#C5A15A]/45 p-6 text-[#FFF8E8] shadow-[0_22px_42px_-12px_rgba(32,24,10,0.48)] flex items-center justify-between gap-4 min-h-[168px] ${className}`}
      style={{
        background:
          'linear-gradient(128deg, #17130D 0%, #342614 48%, #7C5C27 84%, #C5A15A 100%)',
      }}
    >
      {/* Golden silk background curve */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
      >
        <path
          d="M110,180 C185,115 265,55 420,25 L420,180 Z"
          fill="rgba(235, 215, 182, 0.14)"
        />
        <path
          d="M55,180 C150,118 250,65 420,35"
          fill="none"
          stroke="rgba(255, 242, 210, 0.42)"
          strokeWidth="1.4"
        />
      </svg>

      {/* Left Copy + Official OmniPay Logo */}
      <div className="relative z-10 space-y-2.5 max-w-[290px]">
        <div className="flex items-center gap-2.5 flex-wrap">
          <img
            src={logoImg}
            alt="OmniPay Banking Solutions"
            className="h-7 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]"
          />
          <span className="px-2.5 py-0.5 rounded-full border border-[#F5E6C4]/45 bg-[#C5A15A]/25 text-[11px] font-semibold uppercase tracking-wider text-[#FFF8E8]">
            {badgeText}
          </span>
        </div>

        <p className="caption-4 text-[#EEDCB8]/95 leading-snug">{subtitle}</p>

        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#F5E6C4]/50 bg-black/30 hover:bg-[#C5A15A]/25 caption-4 font-semibold text-[#FFF9EC] transition-colors cursor-pointer"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#F5E6C4]" />
        </button>
      </div>

      {/* Right Generated 3D Gold Illustration */}
      <div className="relative z-10 hidden sm:flex items-center justify-end shrink-0">
        <div className="h-28 w-28 md:h-32 md:w-32 rounded-2xl overflow-hidden border border-[#F5E6C4]/35 shadow-elevation-3 bg-[#1E180E]">
          <img
            src={artworkSrc}
            alt={artworkAlt}
            className="w-full h-full object-cover mix-blend-lighten opacity-95"
          />
        </div>
      </div>
    </div>
  );
}
