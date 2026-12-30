import { WifiHigh, LockKey, ShieldCheck } from '@phosphor-icons/react';
import logoImg from '@/assets/logo.png';

/**
 * Miniature sculptée de carte OmniPay pour les bannières et vignettes Comptes / Cartes / Premium.
 */
export function MiniGoldCardArtwork({
  holderName = 'OMNIPAY PRIVATE',
  cardNumber = '4532  5678  9012  3456',
  tier = 'VISA',
  variant = 'gold-dark',
  className = '',
}: {
  holderName?: string;
  cardNumber?: string;
  tier?: string;
  variant?: 'gold-dark' | 'champagne' | 'silver';
  className?: string;
}) {
  const bg =
    variant === 'silver'
      ? 'linear-gradient(130deg, #4B4A48 0%, #8A8780 42%, #D4D1C9 72%, #5A5854 100%)'
      : variant === 'champagne'
      ? 'linear-gradient(130deg, #6E5324 0%, #C5A15A 48%, #EEDCB8 76%, #8F6B28 100%)'
      : 'linear-gradient(130deg, #1E180F 0%, #3F301A 45%, #8D6A2E 78%, #221B11 100%)';

  return (
    <div
      className={`relative aspect-[1.586/1] rounded-xl overflow-hidden border border-[#F5E6C4]/50 shadow-[0_18px_36px_-10px_rgba(32,24,10,0.45)] select-none ${className}`}
      style={{ background: bg }}
    >
      {/* Silk gold SVG curves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-65"
      >
        <path
          d="M80,200 C145,135 205,70 320,30 L320,200 Z"
          fill="rgba(235, 215, 182, 0.22)"
        />
        <path
          d="M35,200 C125,135 215,75 320,38"
          fill="none"
          stroke="rgba(255, 246, 224, 0.45)"
          strokeWidth="1.2"
        />
        <path
          d="M95,200 C175,140 245,98 320,86"
          fill="none"
          stroke="rgba(197, 161, 90, 0.48)"
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 h-full p-3.5 flex flex-col justify-between text-[#FFF8E8]">
        <div className="flex items-center justify-between">
          <img src={logoImg} alt="OmniPay" className="h-5 w-auto object-contain" />
          <WifiHigh className="w-4 h-4 rotate-90 text-[#F5E6C4] opacity-90" />
        </div>

        <div className="flex items-center gap-2 my-auto">
          <div
            className="w-8 h-5 rounded border border-[#FFF2D2]/60"
            style={{
              background: 'linear-gradient(135deg, #FFF5D8 0%, #C5A15A 55%, #8F6B28 100%)',
            }}
          />
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono text-[11px] sm:text-xs tracking-[0.14em] text-[#FFF9EC] whitespace-nowrap">
              {cardNumber}
            </div>
            <div className="text-[9px] tracking-[0.14em] uppercase text-[#EEDCB8]/90 truncate mt-0.5">
              {holderName}
            </div>
          </div>
          <span className="font-sans font-extrabold italic text-sm tracking-wider text-[#FFF9EC]">
            {tier}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Illustration Twin Bank Temples + Sphère Flèche Or pour la bannière Virements.
 */
export function TransferTemplesArtwork() {
  return (
    <div aria-hidden="true" className="relative w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 360 150" className="w-full max-w-[340px] h-auto drop-shadow-[0_10px_20px_rgba(148,112,45,0.28)]">
        <defs>
          <linearGradient id="templeGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF5D8" />
            <stop offset="45%" stopColor="#C5A15A" />
            <stop offset="100%" stopColor="#8F6B28" />
          </linearGradient>
          <linearGradient id="ringArc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C5A15A" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#FFF2D2" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#C5A15A" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Orbital gold flow */}
        <ellipse cx="180" cy="82" rx="132" ry="30" fill="none" stroke="url(#ringArc)" strokeWidth="2.5" />

        {/* Left Bank Temple */}
        <g transform="translate(36, 30)">
          <polygon points="38,0 76,20 0,20" fill="url(#templeGold)" />
          <rect x="4" y="20" width="68" height="6" rx="1" fill="#EBD7B6" />
          <rect x="8" y="26" width="8" height="44" fill="url(#templeGold)" />
          <rect x="22" y="26" width="8" height="44" fill="url(#templeGold)" />
          <rect x="36" y="26" width="8" height="44" fill="url(#templeGold)" />
          <rect x="50" y="26" width="8" height="44" fill="url(#templeGold)" />
          <rect x="62" y="26" width="6" height="44" fill="url(#templeGold)" />
          <rect x="0" y="70" width="76" height="8" rx="2" fill="url(#templeGold)" />
        </g>

        {/* Right Bank Temple */}
        <g transform="translate(248, 30)">
          <polygon points="38,0 76,20 0,20" fill="url(#templeGold)" />
          <rect x="4" y="20" width="68" height="6" rx="1" fill="#EBD7B6" />
          <rect x="8" y="26" width="8" height="44" fill="url(#templeGold)" />
          <rect x="22" y="26" width="8" height="44" fill="url(#templeGold)" />
          <rect x="36" y="26" width="8" height="44" fill="url(#templeGold)" />
          <rect x="50" y="26" width="8" height="44" fill="url(#templeGold)" />
          <rect x="62" y="26" width="6" height="44" fill="url(#templeGold)" />
          <rect x="0" y="70" width="76" height="8" rx="2" fill="url(#templeGold)" />
        </g>

        {/* Center Golden Transfer Sphere */}
        <circle cx="180" cy="70" r="26" fill="url(#templeGold)" stroke="#FFF7E2" strokeWidth="2" />
        <path
          d="M168 70 H190 M183 62 L192 70 L183 78"
          fill="none"
          stroke="#2A2010"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/**
 * Emblème Bouclier Cadenas Or 3D (Centre de Sécurité & Paramètres Sécurité).
 */
export function GoldShieldPadlockArtwork({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'sm' ? 'w-14 h-16' : size === 'lg' ? 'w-28 h-32' : 'w-20 h-24';
  return (
    <div aria-hidden="true" className={`relative flex items-center justify-center ${dim}`}>
      <svg viewBox="0 0 100 115" className="w-full h-full drop-shadow-[0_12px_22px_rgba(148,112,45,0.4)]">
        <defs>
          <linearGradient id="shieldGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF7E0" />
            <stop offset="40%" stopColor="#D7B56D" />
            <stop offset="100%" stopColor="#8F6B28" />
          </linearGradient>
        </defs>
        <path
          d="M50 6 L88 20 V52 C88 79 71 98 50 109 C29 98 12 79 12 52 V20 Z"
          fill="url(#shieldGoldGrad)"
          stroke="#FFF7E2"
          strokeWidth="2.5"
        />
        <path
          d="M50 14 L80 25 V52 C80 74 66 90 50 99 C34 90 20 74 20 52 V25 Z"
          fill="none"
          stroke="#6A4D18"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        {/* Padlock inside shield */}
        <path
          d="M39 50 V43 C39 36.5 44 32 50 32 C56 32 61 36.5 61 43 V50"
          fill="none"
          stroke="#2A1F0D"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <rect x="34" y="49" width="32" height="26" rx="5" fill="#2A1F0D" />
        <circle cx="50" cy="60" r="3.5" fill="#F5E6C4" />
        <rect x="48.5" y="62" width="3" height="7" rx="1.5" fill="#F5E6C4" />
      </svg>
    </div>
  );
}

/**
 * Histogramme 3D Colonnes Or + Flèche Croissance pour Analyses.
 */
export function AnalyticsGoldBarsArtwork() {
  return (
    <div aria-hidden="true" className="relative flex items-end justify-center gap-2.5 h-32 px-4">
      {[34, 48, 62, 78, 96, 114].map((h, i) => (
        <div
          key={i}
          className="w-6 rounded-t-lg border border-[#FFF5D8]/65 shadow-[0_8px_18px_rgba(148,112,45,0.3)]"
          style={{
            height: `${h}px`,
            background:
              'linear-gradient(180deg, #FFF3D4 0%, #C5A15A 45%, #8F6B28 100%)',
          }}
        />
      ))}
    </div>
  );
}

/**
 * Carte OmniPay Premium réutilisable (Couronne Or + Ondes soyeuses sur fond bronze/charbon).
 */
export function OmniPayPremiumPromoCard({
  title = 'OmniPay Premium',
  subtitle,
  ctaLabel,
  onClick,
  compact = false,
  className = '',
}: {
  title?: string;
  subtitle: string;
  ctaLabel: string;
  onClick: () => void;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative rounded-2xl overflow-hidden border border-[#C5A15A]/45 text-[#FFF8E8] shadow-[0_18px_36px_-12px_rgba(32,24,10,0.45)] flex flex-col justify-between ${
        compact ? 'p-5 min-h-[132px]' : 'p-6 min-h-[168px]'
      } ${className}`}
      style={{
        background:
          'linear-gradient(128deg, #1E1911 0%, #3A2C18 46%, #7C5C27 82%, #C5A15A 100%)',
      }}
    >
      {/* Golden silk waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
      >
        <path
          d="M110,180 C185,115 265,55 400,25 L400,180 Z"
          fill="rgba(235, 215, 182, 0.16)"
        />
        <path
          d="M60,180 C155,118 250,65 400,35"
          fill="none"
          stroke="rgba(255, 242, 210, 0.45)"
          strokeWidth="1.5"
        />
      </svg>

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div className="space-y-2 max-w-[260px]">
          <div className="flex items-center gap-2 flex-wrap">
            <img
              src={logoImg}
              alt="OmniPay"
              className="h-7 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]"
            />
            <span className="px-2 py-0.5 rounded-full border border-[#F5E6C4]/45 bg-[#C5A15A]/25 text-[10px] font-semibold uppercase tracking-wider text-[#FFF8E8]">
              {title.replace(/^OmniPay\s*/i, '') || 'Premium'}
            </span>
          </div>
          <p className="caption-4 text-[#EEDCB8]/90 leading-snug">{subtitle}</p>
        </div>
      </div>

      <div className="relative z-10 pt-3">
        <button
          type="button"
          onClick={onClick}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-[#1E1911] shadow-sm transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
          style={{
            background: 'linear-gradient(90deg, #F5E6C4 0%, #C5A15A 100%)',
          }}
        >
          <span>{ctaLabel}</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

/**
 * Badge Zero-Trust dans le pied de la sidebar.
 */
export function SidebarSecurityCard({
  title,
  subtitle,
  onClick,
}: {
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left relative rounded-2xl overflow-hidden border border-[#C5A15A]/45 p-4 text-[#FFF8E8] shadow-elevation-2 group cursor-pointer transition-transform hover:scale-[1.01]"
      style={{
        background: 'linear-gradient(135deg, #1E1911 0%, #3E2F19 52%, #7D5D28 100%)',
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 220 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
      >
        <path d="M55,120 C110,75 155,40 220,25 L220,120 Z" fill="rgba(235,215,182,0.16)" />
        <path d="M25,120 C85,80 140,48 220,30" fill="none" stroke="rgba(255,242,210,0.45)" strokeWidth="1.2" />
      </svg>
      <div className="relative z-10 flex items-start gap-2.5">
        <div className="h-7 w-7 rounded-lg bg-[#C5A15A]/25 border border-[#F5E6C4]/45 flex items-center justify-center shrink-0">
          <ShieldCheck className="h-4 w-4 text-[#F5E6C4]" weight="fill" />
        </div>
        <div className="min-w-0">
          <div className="caption-4 font-semibold text-[#FFF9EC] flex items-center gap-1">
            <span className="truncate">{title}</span>
            <LockKey className="h-3 w-3 text-[#C5A15A] shrink-0" />
          </div>
          <p className="caption-5 text-[#EEDCB8]/85 mt-0.5 leading-tight">{subtitle}</p>
        </div>
      </div>
    </button>
  );
}
