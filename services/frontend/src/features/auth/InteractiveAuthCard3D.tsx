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
import logoImg from '@/assets/logo.png';

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export interface InteractiveAuthCard3DProps {
  variant?: 'login' | 'register';
}

const LOGIN_INDICATORS = [
  { id: 'zt', line1: 'Zero-Trust', line2: 'Protected', icon: ShieldCheck, delay: 0 },
  { id: 'mfa', line1: 'MFA', line2: 'Authentication', icon: LockKey, delay: 0.08 },
  { id: 'enc', line1: 'Encrypted', line2: 'Session', icon: Lightning, delay: 0.16 },
  { id: 'rt', line1: 'Real-time', line2: 'Security', icon: ChartBar, delay: 0.24 },
] as const;

const REGISTER_INDICATORS = [
  { id: 'sec', line1: 'Sécurité', line2: 'Avancée', icon: ShieldCheck, delay: 0 },
  { id: 'fast', line1: 'Accès', line2: 'Instantané', icon: Lightning, delay: 0.08 },
  { id: 'zt2', line1: 'Protection', line2: 'Zero-Trust', icon: Lock, delay: 0.16 },
  { id: 'lux', line1: 'Expérience', line2: 'Premium', icon: Sparkle, delay: 0.24 },
] as const;

export function InteractiveAuthCard3D({ variant = 'login' }: InteractiveAuthCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 4, rotateY: -8 });
  const [sheen, setSheen] = useState({ x: 65, y: 25, active: false });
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
      const rotateY = (px - 0.5) * 18 - 4;
      const rotateX = -(py - 0.5) * 14 + 3;
      setTilt({ rotateX, rotateY });
      setSheen({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
    },
    [reducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    setTilt({ rotateX: 4, rotateY: -8 });
    setSheen({ x: 65, y: 25, active: false });
  }, []);

  const indicators = variant === 'register' ? REGISTER_INDICATORS : LOGIN_INDICATORS;
  const cardNumber = variant === 'register' ? '4532  5678  9012  3456' : '4587  1200  0000  4321';

  const indicatorsGrid = (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 w-full max-w-[520px]">
      {indicators.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.id}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: item.delay, ease: EASE_EDITORIAL }}
            whileHover={reducedMotion ? undefined : { y: -3 }}
            className="flex flex-col items-center justify-center text-center px-2.5 py-3 rounded-2xl bg-obsidian-900/90 backdrop-blur-md border border-[#C5A15A]/25 shadow-elevation-2"
          >
            <div className="h-9 w-9 rounded-xl bg-[#C5A15A]/15 border border-[#C5A15A]/30 flex items-center justify-center text-gold-400 mb-2">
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
    <div className="relative pt-2 pb-4 w-full max-w-[440px]">
      {/* Subtle champagne ambient aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full opacity-75 blur-xl"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(197, 161, 90, 0.28) 0%, rgba(148, 112, 45, 0.1) 48%, transparent 72%)',
        }}
      />

      {/* Glowing Orbital Ring behind card in Registration variant */}
      {variant === 'register' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[112%] h-[58%] rounded-[100%] border-2 border-[#C5A15A]/55 shadow-[0_0_24px_rgba(197,161,90,0.35)]"
          style={{ transform: 'translate(-50%, -50%) rotate(-8deg)' }}
        />
      )}

      {/* 3D Interactive Bank Card */}
      <div
        className="relative z-10 w-[88%] mx-auto"
        style={{ perspective: '1300px' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          ref={cardRef}
          className="relative w-full aspect-[1.6/1] rounded-2xl overflow-hidden border border-[#C5A15A]/55 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_26px_44px_-14px_rgba(32,33,36,0.52),0_0_0_1px_rgba(235,215,182,0.22)]"
          style={{
            transform: reducedMotion
              ? 'rotate(-1.5deg)'
              : `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) rotateZ(-1.5deg)`,
            transformStyle: 'preserve-3d',
            background:
              'linear-gradient(135deg, #1E1D1B 0%, #2C271F 48%, #151412 100%)',
          }}
        >
          {/* Flowing golden silk waves inside card */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 250"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-70"
          >
            <defs>
              <linearGradient id={`waveGold-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EBD7B6" stopOpacity="0.48" />
                <stop offset="50%" stopColor="#C5A15A" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#94702D" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <path
              d="M150,250 C205,165 265,95 400,65 L400,250 Z"
              fill={`url(#waveGold-${variant})`}
            />
            <path
              d="M90,250 C175,180 245,115 400,100"
              fill="none"
              stroke="#EBD7B6"
              strokeOpacity="0.32"
              strokeWidth="1.5"
            />
            <path
              d="M135,250 C210,165 285,120 400,130"
              fill="none"
              stroke="#C5A15A"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
          </svg>

          {/* Specular champagne reflection tracking cursor */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: sheen.active ? 0.95 : 0.65,
              background: `radial-gradient(circle at ${sheen.x}% ${sheen.y}%, rgba(235, 215, 182, 0.34) 0%, rgba(197, 161, 90, 0.12) 38%, transparent 68%)`,
            }}
          />

          {/* Card Content */}
          <div className="relative z-10 h-full p-4 sm:p-5 flex flex-col justify-between text-[#F7F6F1]">
            {/* Top: OmniPay Logo */}
            <div className="flex items-center justify-between gap-2">
              <img
                src={logoImg}
                alt="OmniPay Banking Solutions"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </div>

            {/* Middle: EMV Gold Chip + Contactless */}
            <div className="flex items-center gap-2.5 my-auto">
              <div
                className="w-10 h-7 rounded-md border border-[#94702D]/80 relative overflow-hidden shadow-inner"
                style={{
                  background:
                    'linear-gradient(135deg, #F5E6C4 0%, #C5A15A 52%, #94702D 100%)',
                }}
              >
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#202124]/30" />
                <div className="absolute inset-y-0 left-1/3 w-px bg-[#202124]/30" />
                <div className="absolute inset-y-0 right-1/3 w-px bg-[#202124]/30" />
              </div>
              <WifiHigh className="w-5 h-5 text-[#EBD7B6] rotate-90 opacity-90" />
            </div>

            {/* Bottom: Foil Number + Holder + VISA */}
            <div className="flex items-end justify-between gap-3">
              <div className="space-y-1">
                <div className="font-mono text-sm sm:text-base tracking-[0.16em] text-[#F5E6C4] tabular-nums">
                  {cardNumber}
                </div>
                <div className="text-[11px] font-medium tracking-[0.16em] text-[#E9E7E0]/90 uppercase">
                  AYOUB ACHMAOUI
                </div>
              </div>

              <span className="font-sans font-bold italic text-lg sm:text-xl tracking-wider text-[#EBD7B6]">
                VISA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Brushed Metallic Gold Circular Pedestal */}
      <div aria-hidden="true" className="relative -mt-3 mx-auto w-[74%] flex flex-col items-center">
        {/* Top metallic plate */}
        <div
          className="w-full h-5 rounded-[100%] border border-[#F5E6C4]/70 shadow-[0_-2px_10px_rgba(197,161,90,0.35)]"
          style={{
            background:
              'linear-gradient(90deg, #8F6B28 0%, #EBD7B6 28%, #C5A15A 52%, #F5E6C4 72%, #8F6B28 100%)',
          }}
        />
        {/* Lower pedestal base step */}
        <div
          className="w-[106%] h-4 -mt-2 rounded-[100%] border border-[#94702D]/60 shadow-[0_12px_22px_rgba(32,33,36,0.35)]"
          style={{
            background:
              'linear-gradient(90deg, #6E5019 0%, #C5A15A 25%, #8F6B28 55%, #DFC38C 78%, #6E5019 100%)',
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
