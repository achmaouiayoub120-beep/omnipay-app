import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Fingerprint,
  LockKey,
  Pulse,
  WifiHigh,
} from '@phosphor-icons/react';
import logoImg from '@/assets/logo.png';

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const FLOATING_INDICATORS = [
  {
    id: 'zero-trust',
    label: 'Zero-Trust Protected',
    sub: 'Vérification continue',
    icon: ShieldCheck,
    delay: 0,
  },
  {
    id: 'mfa',
    label: 'MFA Authentication',
    sub: 'Validation 6 chiffres',
    icon: Fingerprint,
    delay: 0.1,
  },
  {
    id: 'encrypted',
    label: 'Encrypted Session',
    sub: 'Jeton RAM exclusif',
    icon: LockKey,
    delay: 0.2,
  },
  {
    id: 'realtime',
    label: 'Real-time Security',
    sub: 'Alertes Telegram live',
    icon: Pulse,
    delay: 0.3,
  },
] as const;

export function InteractiveAuthCard3D() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [sheen, setSheen] = useState({ x: 50, y: 50, active: false });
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
      const rotateY = (px - 0.5) * 14;
      const rotateX = -(py - 0.5) * 12;
      setTilt({ rotateX, rotateY });
      setSheen({ x: Math.round(px * 100), y: Math.round(py * 100), active: true });
    },
    [reducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setSheen((prev) => ({ ...prev, active: false }));
  }, []);

  return (
    <div className="relative space-y-5">
      {/* Subtle champagne ambient aura behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl opacity-70"
        style={{
          background:
            'radial-gradient(circle at 30% 35%, rgba(197, 161, 90, 0.18), transparent 58%), radial-gradient(circle at 80% 70%, rgba(148, 112, 45, 0.12), transparent 55%)',
        }}
      />

      {/* Interactive 3D Virtual Private Bank Card */}
      <div
        className="relative w-full max-w-[420px]"
        style={{ perspective: '1200px' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          ref={cardRef}
          className="relative w-full aspect-[1.6/1] rounded-2xl overflow-hidden border border-[#C5A15A]/45 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_24px_48px_-16px_rgba(32,33,36,0.35),0_0_0_1px_rgba(197,161,90,0.2)]"
          style={{
            transform: reducedMotion
              ? 'none'
              : `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
            transformStyle: 'preserve-3d',
            background:
              'linear-gradient(135deg, #202124 0%, #2B2D31 52%, #18191B 100%)',
          }}
        >
          {/* Specular champagne reflection reacting to cursor */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: sheen.active ? 0.9 : 0.45,
              background: `radial-gradient(circle at ${sheen.x}% ${sheen.y}%, rgba(197, 161, 90, 0.28) 0%, rgba(148, 112, 45, 0.08) 38%, transparent 70%)`,
            }}
          />

          {/* Fine architectural gold hairline frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-xl border border-[#C5A15A]/20"
          />

          {/* Card Content */}
          <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between text-[#F7F6F1]">
            {/* Top row: Logo + Private tier badge */}
            <div className="flex items-center justify-between gap-3">
              <img
                src={logoImg}
                alt="OmniPay Private Banking"
                className="h-7 sm:h-8 w-auto object-contain"
              />
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wider uppercase border border-[#C5A15A]/40 bg-[#C5A15A]/15 text-[#EBD7B6]">
                Private Reserve
              </span>
            </div>

            {/* Middle row: EMV Gold Chip + Contactless */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* Realistic metallic EMV chip */}
                <div
                  className="w-11 h-8 rounded-md border border-[#94702D]/70 relative overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(135deg, #EBD7B6 0%, #C5A15A 55%, #94702D 100%)',
                  }}
                >
                  <div className="absolute inset-x-0 top-1/2 h-px bg-[#202124]/25" />
                  <div className="absolute inset-y-0 left-1/3 w-px bg-[#202124]/25" />
                  <div className="absolute inset-y-0 right-1/3 w-px bg-[#202124]/25" />
                </div>
                <WifiHigh className="w-5 h-5 text-[#C5A15A] rotate-90" />
              </div>

              <span className="font-mono text-xs tracking-[0.2em] text-[#E9E7E0]/75">
                ZERO-TRUST
              </span>
            </div>

            {/* Bottom row: Masked card number + Network */}
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1">
                <div className="font-mono text-sm sm:text-base tracking-[0.18em] text-[#FFFFFF] tabular-nums">
                  4532 •••• •••• 4821
                </div>
                <div className="flex items-center gap-4 text-[11px] text-[#E9E7E0]/70 tracking-wider uppercase">
                  <span>Titulaire Privé</span>
                  <span className="font-mono">VAL 12/28</span>
                </div>
              </div>

              <div className="text-right leading-none">
                <span className="block font-semibold text-sm tracking-wider text-[#FFFFFF]">
                  VISA
                </span>
                <span className="text-[10px] tracking-[0.16em] text-[#C5A15A] uppercase">
                  Infinite
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Security Indicators (2x2 refined grid) */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-[490px]">
        {FLOATING_INDICATORS.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.id}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: item.delay, ease: EASE_EDITORIAL }}
              whileHover={reducedMotion ? undefined : { y: -2 }}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-obsidian-900/95 border border-obsidian-700/80 shadow-elevation-1"
            >
              <div className="h-8 w-8 rounded-lg bg-[#C5A15A]/15 border border-[#C5A15A]/30 flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4 text-gold-400" />
              </div>
              <div className="min-w-0">
                <div className="caption-3 text-platinum-50 truncate">{item.label}</div>
                <div className="caption-5 text-platinum-400 truncate">{item.sub}</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
