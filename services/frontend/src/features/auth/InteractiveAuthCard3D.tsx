import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Lock,
  Lightning,
  ChartBar,
  WifiHigh,
  LockKey,
  Sparkle,
} from '@phosphor-icons/react';
import { useI18n } from '@/shared/i18n/i18n.store';
import logoImg from '@/assets/logo.png';

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export interface InteractiveAuthCard3DProps {
  variant?: 'login' | 'register';
  holderPreview?: string;
}

export function InteractiveAuthCard3D({
  variant = 'login',
  holderPreview,
}: InteractiveAuthCard3DProps) {
  const { t } = useI18n();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 5, rotateY: -9 });
  const [sheen, setSheen] = useState({ x: 64, y: 26, active: false });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reducedMotion || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * 20 - 4;
      const rotateX = -(py - 0.5) * 15 + 3;
      setTilt({ rotateX, rotateY });
      setSheen({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
    },
    [reducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    setTilt({ rotateX: 5, rotateY: -9 });
    setSheen({ x: 64, y: 26, active: false });
  }, []);

  const loginIndicators = [
    {
      id: 'zt',
      line1: t('Protection', 'Zero-Trust'),
      line2: t('Zero-Trust', 'Protected'),
      icon: ShieldCheck,
      delay: 0,
    },
    {
      id: 'mfa',
      line1: t('Authentification', 'MFA'),
      line2: t('Double MFA', 'Authentication'),
      icon: LockKey,
      delay: 0.08,
    },
    {
      id: 'enc',
      line1: t('Session', 'Encrypted'),
      line2: t('Chiffrée', 'Session'),
      icon: Lightning,
      delay: 0.16,
    },
    {
      id: 'rt',
      line1: t('Sécurité', 'Real-time'),
      line2: t('Temps Réel', 'Security'),
      icon: ChartBar,
      delay: 0.24,
    },
  ];

  const registerIndicators = [
    {
      id: 'sec',
      line1: t('Sécurité', 'Advanced'),
      line2: t('Avancée', 'Security'),
      icon: ShieldCheck,
      delay: 0,
    },
    {
      id: 'fast',
      line1: t('Accès', 'Instant'),
      line2: t('Instantané', 'Access'),
      icon: Lightning,
      delay: 0.08,
    },
    {
      id: 'zt2',
      line1: t('Protection', 'Zero-Trust'),
      line2: t('Zero-Trust', 'Protection'),
      icon: Lock,
      delay: 0.16,
    },
    {
      id: 'lux',
      line1: t('Expérience', 'Premium'),
      line2: t('Premium', 'Experience'),
      icon: Sparkle,
      delay: 0.24,
    },
  ];

  const indicators = variant === 'register' ? registerIndicators : loginIndicators;
  const cardNumber = variant === 'register' ? '4532  5678  9012  3456' : '4587  1200  0000  4321';

  const sanitizedPreview = holderPreview?.trim();
  const displayHolder =
    sanitizedPreview && sanitizedPreview.length >= 2
      ? sanitizedPreview.toUpperCase().slice(0, 26)
      : variant === 'register'
      ? t('MEMBRE PRIVÉ • OR', 'PRIVATE CLIENT • GOLD')
      : t('CARTE PRIVÉE • OMNIPAY', 'PRIVATE RESERVE • OMNIPAY');

  const indicatorsGrid = (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 w-full max-w-[530px]">
      {indicators.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.id}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: item.delay, ease: EASE_EDITORIAL }}
            whileHover={reducedMotion ? undefined : { y: -3 }}
            className="flex flex-col items-center justify-center text-center px-2.5 py-3 rounded-2xl bg-obsidian-900/90 backdrop-blur-md border border-[#C5A15A]/30 shadow-elevation-2"
          >
            <div className="h-9 w-9 rounded-xl bg-[#C5A15A]/15 border border-[#C5A15A]/35 flex items-center justify-center text-gold-400 mb-2">
              <Icon className="h-4 w-4" weight="duotone" />
            </div>
            <div className="caption-4 text-platinum-50 font-semibold leading-tight">{item.line1}</div>
            <div className="caption-5 text-platinum-400 leading-tight mt-0.5">{item.line2}</div>
          </motion.div>
        );
      })}
    </div>
  );

  const cardShowcase = (
    <div className="relative pt-3 pb-5 w-full max-w-[460px]">
      {/* Sunlit champagne-gold & warm titanium aura behind card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-full opacity-90 blur-2xl"
        style={{
          background:
            'radial-gradient(ellipse at 54% 44%, rgba(235, 215, 182, 0.55) 0%, rgba(197, 161, 90, 0.34) 40%, rgba(148, 112, 45, 0.12) 66%, transparent 78%)',
        }}
      />

      {/* Sculptural orbital champagne ring behind card (enhanced on register) */}
      <motion.div
        aria-hidden="true"
        animate={reducedMotion ? undefined : { opacity: [0.65, 0.95, 0.65] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className={`pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border ${
          variant === 'register'
            ? 'w-[114%] h-[60%] border-2 border-[#EBD7B6]/80 shadow-[0_0_28px_rgba(197,161,90,0.45)]'
            : 'w-[106%] h-[52%] border border-[#C5A15A]/45 shadow-[0_0_20px_rgba(197,161,90,0.25)]'
        }`}
        style={{ transform: 'translate(-50%, -50%) rotate(-7deg)' }}
      />

      {/* Micro floating champagne stardust particles */}
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
          <motion.span
            animate={{ y: [-4, 6, -4], opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-4 right-5 h-2 w-2 rounded-full bg-[#F5E6C4] shadow-[0_0_12px_#C5A15A]"
          />
          <motion.span
            animate={{ y: [5, -5, 5], opacity: [0.35, 0.9, 0.35] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
            className="absolute bottom-14 left-2 h-1.5 w-1.5 rounded-full bg-[#EBD7B6] shadow-[0_0_10px_#C5A15A]"
          />
          <motion.span
            animate={{ scale: [0.9, 1.25, 0.9], opacity: [0.4, 0.95, 0.4] }}
            transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
            className="absolute top-1/3 left-3 h-1.5 w-1.5 rounded-full bg-[#FFF7E2] shadow-[0_0_12px_#EBD7B6]"
          />
        </div>
      )}

      {/* 3D Interactive Brushed Gold & Sovereign Bronze Bank Card */}
      <div
        className="relative z-10 w-[90%] mx-auto"
        style={{ perspective: '1400px' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          ref={cardRef}
          className="relative w-full aspect-[1.586/1] rounded-[20px] overflow-hidden border border-[#F5E6C4]/75 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_28px_48px_-14px_rgba(74,56,22,0.48),0_0_0_1px_rgba(148,112,45,0.45),inset_0_1px_1px_rgba(255,250,235,0.6)]"
          style={{
            transform: reducedMotion
              ? 'rotate(-1.5deg)'
              : `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) rotateZ(-1.5deg)`,
            transformStyle: 'preserve-3d',
            background:
              'linear-gradient(126deg, #3A2C19 0%, #7C5E2D 24%, #C5A15A 48%, #EEDCB8 66%, #9E7835 84%, #45351D 100%)',
          }}
        >
          {/* Fine brushed horizontal metal micro-grain */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35 mix-blend-overlay"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0px, transparent 1px, rgba(32,25,14,0.18) 2px, transparent 3px)',
            }}
          />

          {/* Architectural Guilloche, Sovereign Vault Meridians & Molten Gold Silk Waves */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 265"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id={`silkRibbonA-${variant}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.1" />
                <stop offset="48%" stopColor="#F5E6C4" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#C5A15A" stopOpacity="0.14" />
              </linearGradient>
              <linearGradient id={`silkRibbonB-${variant}`} x1="15%" y1="100%" x2="100%" y2="20%">
                <stop offset="0%" stopColor="#94702D" stopOpacity="0.28" />
                <stop offset="60%" stopColor="#FFF6E0" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#6D501B" stopOpacity="0.1" />
              </linearGradient>
              <radialGradient id={`prismCore-${variant}`} cx="74%" cy="38%" r="48%">
                <stop offset="0%" stopColor="#FFF9EC" stopOpacity="0.45" />
                <stop offset="55%" stopColor="#EBD7B6" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#C5A15A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Luminous top-right bullion glow */}
            <rect width="420" height="265" fill={`url(#prismCore-${variant})`} />

            {/* Concentric Swiss Private Bank Guilloche Vault Rings */}
            <g stroke="#FFF7E2" strokeOpacity="0.22" fill="none" strokeWidth="0.75">
              <circle cx="315" cy="112" r="46" />
              <circle cx="315" cy="112" r="68" strokeDasharray="3 4" />
              <circle cx="315" cy="112" r="90" />
              <circle cx="315" cy="112" r="114" strokeOpacity="0.14" />
              <ellipse cx="315" cy="112" rx="90" ry="34" transform="rotate(-18 315 112)" />
              <ellipse cx="315" cy="112" rx="90" ry="34" transform="rotate(28 315 112)" />
            </g>

            {/* Multi-layered flowing liquid champagne silk waves */}
            <path
              d="M95,265 C175,180 245,95 420,42 L420,265 Z"
              fill={`url(#silkRibbonA-${variant})`}
            />
            <path
              d="M175,265 C235,190 295,128 420,104 L420,265 Z"
              fill={`url(#silkRibbonB-${variant})`}
            />
            <path
              d="M35,265 C140,185 240,85 420,28"
              fill="none"
              stroke="#FFF9EC"
              strokeOpacity="0.52"
              strokeWidth="1.5"
            />
            <path
              d="M78,265 C175,190 265,112 420,62"
              fill="none"
              stroke="#F5E6C4"
              strokeOpacity="0.4"
              strokeWidth="1.1"
            />
            <path
              d="M128,265 C215,192 300,140 420,122"
              fill="none"
              stroke="#5A4219"
              strokeOpacity="0.32"
              strokeWidth="1.2"
            />
          </svg>

          {/* Subtle Left Dark Contrast Scrim so Card Typography Always Reads Crisp AA */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, rgba(28, 22, 13, 0.56) 0%, rgba(28, 22, 13, 0.24) 52%, rgba(28, 22, 13, 0.14) 100%)',
            }}
          />

          {/* Interactive Specular Cursor Spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: sheen.active ? 1 : 0.7,
              background: `radial-gradient(circle at ${sheen.x}% ${sheen.y}%, rgba(255, 249, 232, 0.42) 0%, rgba(235, 215, 182, 0.18) 32%, transparent 64%)`,
            }}
          />

          {/* Crisp Metallic Inner Diamond Frame */}
          <div className="pointer-events-none absolute inset-2 rounded-[14px] border border-[#FFF7E2]/25" />

          {/* Card Content Layer */}
          <div className="relative z-10 h-full p-4 sm:p-5 flex flex-col justify-between text-[#FFF9EC]">
            {/* Top Row: OmniPay Logo + Holographic Reserve Seal */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center px-2 py-1 rounded-xl bg-[#1E170D]/45 backdrop-blur-sm border border-[#F5E6C4]/30 shadow-sm shrink-0">
                <img
                  src={logoImg}
                  alt="OmniPay Banking Solutions"
                  className="h-5 sm:h-7 w-auto object-contain"
                />
              </div>

              <div className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-[#1E170D]/50 backdrop-blur-sm border border-[#FFF2D2]/45 shadow-sm whitespace-nowrap shrink-0">
                <Sparkle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#FFE8B3] shrink-0" weight="fill" />
                <span className="text-[8px] sm:text-[10px] font-mono tracking-[0.08em] sm:tracking-[0.14em] font-semibold uppercase text-[#FFF6DE]">
                  {t('RÉSERVE OR • ZERO-TRUST', 'GOLD RESERVE • ZERO-TRUST')}
                </span>
              </div>
            </div>

            {/* Middle Row: Detailed 24K EMV Chip + NFC + Vault Edition Tag */}
            <div className="flex items-center justify-between gap-3 my-auto">
              <div className="flex items-center gap-2.5">
                {/* 24K Sculpted EMV Chip */}
                <div
                  className="w-11 h-8 rounded-[7px] border border-[#FFF2D2]/75 relative overflow-hidden shadow-[0_2px_6px_rgba(32,24,10,0.45),inset_0_1px_1px_rgba(255,255,255,0.65)]"
                  style={{
                    background:
                      'linear-gradient(135deg, #FFF5D8 0%, #DFBE7B 45%, #B4893D 75%, #F4DFB4 100%)',
                  }}
                >
                  <div className="absolute inset-x-0 top-1/2 h-px bg-[#4A3716]/45" />
                  <div className="absolute inset-y-0 left-[30%] w-px bg-[#4A3716]/45" />
                  <div className="absolute inset-y-0 right-[30%] w-px bg-[#4A3716]/45" />
                  <div className="absolute inset-x-[30%] inset-y-[26%] rounded-[3px] border border-[#4A3716]/45" />
                </div>
                <WifiHigh className="w-5 h-5 text-[#FFF4DA] rotate-90 drop-shadow" weight="bold" />
              </div>

              <div className="hidden sm:flex flex-col items-end text-right leading-tight">
                <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-[#FFF2D2]/85">
                  PRIVATE METAL
                </span>
                <span className="text-[9px] font-mono tracking-[0.16em] text-[#FFF9EC]/75">
                  TLS 1.3 • AES-256
                </span>
              </div>
            </div>

            {/* Bottom Row: Embossed Card Number, Generic Institutional Holder & VISA Infinite */}
            <div className="flex items-end justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div
                  className="font-mono text-[13px] sm:text-[17px] font-semibold tracking-[0.12em] sm:tracking-[0.17em] text-[#FFF9EC] tabular-nums whitespace-nowrap"
                  style={{ textShadow: '0 1px 3px rgba(24, 18, 8, 0.72)' }}
                >
                  {cardNumber}
                </div>
                <div className="flex items-center gap-2 sm:gap-3 text-[9px] sm:text-[10px] tracking-[0.11em] sm:tracking-[0.14em] text-[#FFF3D8]/90 font-mono">
                  <span className="whitespace-nowrap shrink-0">{t('EXP 12/29', 'VALID 12/29')}</span>
                  <span aria-hidden="true">•</span>
                  <span className="uppercase font-sans font-semibold tracking-[0.12em] sm:tracking-[0.16em] whitespace-nowrap truncate max-w-[165px] sm:max-w-[240px]">
                    {displayHolder}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end leading-none shrink-0">
                <span
                  className="font-sans font-extrabold italic text-lg sm:text-[21px] tracking-wider text-[#FFF9EC]"
                  style={{ textShadow: '0 1px 4px rgba(24, 18, 8, 0.65)' }}
                >
                  VISA
                </span>
                <span className="text-[9px] font-mono tracking-[0.22em] text-[#FFF2D2] uppercase mt-0.5">
                  Infinite
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Triple-Tier Sculpted Brushed Gold Pedestal */}
      <div aria-hidden="true" className="relative -mt-3 mx-auto w-[76%] flex flex-col items-center">
        <div
          className="w-[82%] h-2.5 rounded-[100%] bg-[#FFF2D2]/30 blur-[3px] mb-[-6px]"
        />
        <div
          className="w-full h-5 rounded-[100%] border border-[#FFF7E2]/80 shadow-[0_-2px_12px_rgba(197,161,90,0.45)]"
          style={{
            background:
              'linear-gradient(90deg, #7D5D22 0%, #EBD7B6 24%, #FFF6E0 46%, #C5A15A 68%, #F5E6C4 84%, #7D5D22 100%)',
          }}
        />
        <div
          className="w-[107%] h-4 -mt-2 rounded-[100%] border border-[#94702D]/70 shadow-[0_14px_24px_rgba(44,34,16,0.38)]"
          style={{
            background:
              'linear-gradient(90deg, #5F4414 0%, #C5A15A 26%, #94702D 52%, #EBD7B6 76%, #5F4414 100%)',
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="relative space-y-5">
      {variant === 'login' ? (
        <>
          {indicatorsGrid}
          {cardShowcase}
        </>
      ) : (
        <>
          {cardShowcase}
          {indicatorsGrid}
        </>
      )}
    </div>
  );
}
