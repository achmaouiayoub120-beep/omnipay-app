import React, { useState, useRef, useCallback, useEffect } from 'react';
import { WifiHigh } from '@phosphor-icons/react';
import { CardDTO } from '../cards.types';
import { cn } from '@/shared/lib/utils';
import logoImg from '@/assets/logo.png';

export interface BankCard3DProps {
  card: CardDTO;
  isActive?: boolean;
  isRevealed?: boolean;
  compact?: boolean;
  className?: string;
}

const SURFACE_BACKGROUNDS = {
  'gold-dark':
    'linear-gradient(128deg, #17130E 0%, #332718 42%, #7D5E2A 78%, #201A12 100%)',
  'platinum-silver':
    'linear-gradient(128deg, #3D3E42 0%, #7C7F87 38%, #C9CCD2 68%, #47494E 100%)',
  'obsidian-gold':
    'linear-gradient(128deg, #12151C 0%, #272A33 48%, #5D4A28 84%, #181B22 100%)',
  'champagne-gold':
    'linear-gradient(128deg, #4A381C 0%, #9F7B32 45%, #E7CE99 72%, #6D5122 100%)',
} as const;

function NetworkBadge({
  network = 'VISA',
  compact = false,
}: {
  network?: CardDTO['network'];
  compact?: boolean;
}) {
  if (network === 'MASTERCARD') {
    return (
      <div className="flex flex-col items-end leading-none shrink-0">
        <div className="flex items-center -space-x-1.5">
          <span className={cn('rounded-full bg-[#EB001B] opacity-90', compact ? 'h-3.5 w-3.5' : 'h-5 w-5')} />
          <span className={cn('rounded-full bg-[#F79E1B] opacity-90', compact ? 'h-3.5 w-3.5' : 'h-5 w-5')} />
        </div>
        <span className={cn('font-medium tracking-wider text-white/85 mt-0.5 lowercase', compact ? 'text-[6px]' : 'text-[8px]')}>
          mastercard
        </span>
      </div>
    );
  }

  if (network === 'AMEX') {
    return (
      <div
        className={cn(
          'rounded bg-[#2E77BC] border border-white/40 text-white font-bold tracking-wider uppercase leading-tight text-center shadow-sm shrink-0',
          compact ? 'px-1.5 py-0.5 text-[6px]' : 'px-2 py-1 text-[8px]'
        )}
      >
        AMERICAN
        <br />
        EXPRESS
      </div>
    );
  }

  return (
    <span
      className={cn(
        'font-sans font-extrabold italic tracking-wider text-[#FFF8E8] shrink-0 leading-none',
        compact ? 'text-[13px]' : 'text-lg sm:text-xl'
      )}
      style={{ textShadow: '0 1px 3px rgba(0,0,0,0.65)' }}
    >
      VISA
    </span>
  );
}

export function BankCard3D({
  card,
  isActive = false,
  isRevealed = false,
  compact = false,
  className = '',
}: BankCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [sheen, setSheen] = useState({ x: 65, y: 30, active: false });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isActive || reducedMotion || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      setTilt({
        rotateY: (px - 0.5) * 16,
        rotateX: -(py - 0.5) * 12,
      });
      setSheen({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
    },
    [isActive, reducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setSheen({ x: 65, y: 30, active: false });
  }, []);

  const surface = SURFACE_BACKGROUNDS[card.surfaceVariant || 'gold-dark'];

  return (
    <div
      className={cn('w-full aspect-[1.586/1] select-none', className)}
      style={{ perspective: '1300px' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={cardRef}
        className={cn(
          'relative w-full h-full overflow-hidden border transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          compact ? 'rounded-[13px]' : 'rounded-[18px]',
          isActive
            ? 'border-[#F5E6C4]/75 shadow-[0_28px_50px_-14px_rgba(38,28,12,0.58),0_0_24px_rgba(197,161,90,0.32)]'
            : 'border-[#EBD7B6]/45 shadow-[0_18px_32px_-12px_rgba(32,24,10,0.42)]',
          card.isFrozen && 'grayscale contrast-90 brightness-75'
        )}
        style={{
          background: surface,
          transform:
            isActive && !reducedMotion
              ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`
              : 'none',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Brushed metallic micro-grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0px, transparent 1px, rgba(0,0,0,0.2) 2px, transparent 3px)',
          }}
        />

        {/* Curved gold silk waves inside the card */}
        <svg
          aria-hidden="true"
          viewBox="0 0 380 240"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <defs>
            <linearGradient id={`cardSilk-${card.id}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFF5D8" stopOpacity="0.06" />
              <stop offset="50%" stopColor="#EBD7B6" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#C5A15A" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path d="M90,240 C165,165 235,85 380,35 L380,240 Z" fill={`url(#cardSilk-${card.id})`} />
          <path d="M35,240 C140,165 235,78 380,24" fill="none" stroke="#FFF6E0" strokeOpacity="0.48" strokeWidth="1.4" />
          <path d="M105,240 C190,175 265,112 380,90" fill="none" stroke="#DFC081" strokeOpacity="0.42" strokeWidth="1.1" />
        </svg>

        {/* Pointer-responsive golden specular sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: sheen.active ? 0.95 : 0.45,
            background: `radial-gradient(circle at ${sheen.x}% ${sheen.y}%, rgba(255, 248, 224, 0.34) 0%, rgba(197, 161, 90, 0.14) 35%, transparent 65%)`,
          }}
        />

        {/* Subtle inner bevel hairline */}
        <div
          className={cn(
            'pointer-events-none absolute border border-[#FFF6DE]/20',
            compact ? 'inset-1 rounded-[10px]' : 'inset-1.5 rounded-[14px]'
          )}
        />

        {/* Card Artwork & Information Layer */}
        <div
          className={cn(
            'relative z-10 h-full flex flex-col justify-between text-[#FFF8E8]',
            compact ? 'p-2.5' : 'p-4 sm:p-5'
          )}
        >
          {/* Top Row: Original OmniPay Bank Logo & Contactless */}
          <div className="flex items-center justify-between gap-2">
            <img
              src={logoImg}
              alt="OmniPay Banking Solutions"
              className={cn(
                'w-auto object-contain select-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]',
                compact ? 'h-4 sm:h-[18px]' : 'h-6 sm:h-7'
              )}
            />
            <WifiHigh
              className={cn(
                'rotate-90 text-[#F5E6C4]/90 shrink-0',
                compact ? 'h-3.5 w-3.5' : 'h-4 w-4 sm:h-5 sm:w-5'
              )}
              weight="bold"
            />
          </div>

          {/* Middle Row: Detailed 24K Gold EMV Chip */}
          <div className="my-auto flex items-center gap-2.5">
            <div
              className={cn(
                'border border-[#FFF2D2]/70 relative overflow-hidden shadow-inner',
                compact ? 'w-6 h-4 rounded-[4px]' : 'w-9 h-6 sm:w-10 sm:h-7 rounded-[6px]'
              )}
              style={{
                background: 'linear-gradient(135deg, #FFF5D8 0%, #DFBE7B 48%, #9E7531 100%)',
              }}
            >
              <div className="absolute inset-x-0 top-1/2 h-px bg-[#4A3716]/45" />
              <div className="absolute inset-y-0 left-[32%] w-px bg-[#4A3716]/45" />
              <div className="absolute inset-y-0 right-[32%] w-px bg-[#4A3716]/45" />
            </div>
          </div>

          {/* Bottom Row: Masked PAN (or timed reveal) + Holder + Network */}
          <div className="flex items-end justify-between gap-1.5">
            <div className={cn('min-w-0', compact ? 'space-y-0.5' : 'space-y-1')}>
              <div
                className={cn(
                  'font-mono font-semibold text-[#FFF9EC] tabular-nums whitespace-nowrap',
                  compact ? 'text-[9px] tracking-[0.04em]' : 'text-xs sm:text-[15px] tracking-[0.14em]'
                )}
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.75)' }}
              >
                {isRevealed ? card.fullPan : card.maskedPan}
              </div>
              <div
                className={cn(
                  'uppercase text-[#F5E6C4]/95 font-medium truncate',
                  compact ? 'text-[7.5px] tracking-[0.06em]' : 'text-[10px] sm:text-[11px] tracking-[0.15em]'
                )}
              >
                {card.cardholderName}
              </div>
            </div>

            <NetworkBadge network={card.network} compact={compact} />
          </div>
        </div>
      </div>
    </div>
  );
}
