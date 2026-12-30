import React from 'react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Card } from '@/shared/ui';

export interface AdminKpiCardProps {
  label: string;
  value: string;
  trend: string;
  trendUp?: boolean;
  tone?: 'gold' | 'emerald' | 'crimson';
  icon: React.ReactNode;
  watermarkIcon?: React.ReactNode;
  sparkData?: number[];
  onClick?: () => void;
}

const SPARK_COLORS = {
  gold: { stroke: '#C5A15A', fill: '#DFC081' },
  emerald: { stroke: '#10B981', fill: '#34D399' },
  crimson: { stroke: '#EF4444', fill: '#FCA5A5' },
};

const ICON_TONE = {
  gold: 'bg-gold-400/15 border-gold-400/35 text-gold-400',
  emerald: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500',
  crimson: 'bg-crimson-500/12 border-crimson-500/30 text-crimson-500',
};

export function AdminKpiCard({
  label,
  value,
  trend,
  trendUp = true,
  tone = 'gold',
  icon,
  watermarkIcon,
  sparkData,
  onClick,
}: AdminKpiCardProps) {
  const colors = SPARK_COLORS[tone];
  const chartPoints = (sparkData || []).map((v, i) => ({ i, v }));

  return (
    <Card
      onClick={onClick}
      className={`relative p-4 sm:p-5 overflow-hidden flex items-center justify-between gap-3 transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:border-[#C5A15A]/55 hover:-translate-y-0.5' : ''
      }`}
    >
      {/* Left: Icon + Title + Metric + Trend */}
      <div className="flex items-start gap-3 min-w-0 z-10">
        <span
          className={`h-10 w-10 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${ICON_TONE[tone]}`}
        >
          {icon}
        </span>

        <div className="min-w-0">
          <div className="caption-4 text-platinum-400 truncate">{label}</div>
          <div className="heading-6 sm:heading-5 font-bold text-platinum-50 tabular-nums mt-0.5 whitespace-nowrap">
            {value}
          </div>
          <div
            className={`caption-5 font-semibold mt-0.5 ${
              trendUp ? 'text-emerald-500' : 'text-crimson-500'
            }`}
          >
            {trend}
          </div>
        </div>
      </div>

      {/* Right: Optional Recharts Sparkline OR subtle background watermark icon */}
      {chartPoints.length > 0 && (
        <div className="w-20 sm:w-24 h-12 shrink-0 -mb-2 opacity-90" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartPoints} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id={`spark-${tone}-${label.replace(/\W+/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.fill} stopOpacity={0.55} />
                  <stop offset="95%" stopColor={colors.fill} stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke={colors.stroke}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#spark-${tone}-${label.replace(/\W+/g, '')})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {!chartPoints.length && watermarkIcon && (
        <div
          aria-hidden="true"
          className="pointer-events-none text-gold-400/15 shrink-0 self-end -mr-1 -mb-1"
        >
          {watermarkIcon}
        </div>
      )}
    </Card>
  );
}
