'use client';
import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Load, formatINR } from '@/lib/storage';

interface DriverEarningsChartProps {
  completedLoads: Load[];
}

// Simulated weekly earnings data for the driver
const weeklyEarnings = [
  { week: 'W1 Mar', earned: 22000, loads: 1 },
  { week: 'W2 Mar', earned: 18000, loads: 1 },
  { week: 'W3 Mar', earned: 19500, loads: 1 },
  { week: 'W4 Mar', earned: 0, loads: 0 },
  { week: 'W1 Apr', earned: 38500, loads: 1 },
  { week: 'W2 Apr', earned: 0, loads: 0 },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function EarningsTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[hsl(var(--border))] rounded-lg shadow-lg p-3 text-xs">
      <p className="font-semibold text-[hsl(var(--foreground))] mb-1">{label}</p>
      <p className="text-[hsl(var(--muted-foreground))]">
        Earned:{' '}
        <span className="font-bold text-[hsl(var(--foreground))]">
          {formatINR(payload[0].value)}
        </span>
      </p>
    </div>
  );
}

export default function DriverEarningsChart({ completedLoads }: DriverEarningsChartProps) {
  const totalThisMonth = weeklyEarnings.reduce((s, w) => s + w.earned, 0);

  return (
    <div className="bg-white rounded-xl border border-[hsl(var(--border))] p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-[hsl(var(--foreground))]">
            Weekly Earnings Trend
          </h3>
          <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
            Freight income over last 6 weeks
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">Total (6 wks)</p>
          <p className="text-lg font-bold font-mono text-[hsl(var(--foreground))] tabular-nums">
            {formatINR(totalThisMonth)}
          </p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={weeklyEarnings} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 88%)" vertical={false} />
          <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'hsl(215 15% 48%)' }} />
          <YAxis
            tick={{ fontSize: 11, fill: 'hsl(215 15% 48%)' }}
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`}
          />
          <Tooltip content={<EarningsTooltip />} />
          <Bar dataKey="earned" radius={[4, 4, 0, 0]}>
            {weeklyEarnings.map((entry) => (
              <Cell
                key={`earn-bar-${entry.week}`}
                fill={entry.earned > 0 ? '#f97316' : 'hsl(214 20% 88%)'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[#f97316]" />
          <span className="text-xs text-[hsl(var(--muted-foreground))]">Earnings week</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[hsl(214,20%,88%)]" />
          <span className="text-xs text-[hsl(var(--muted-foreground))]">No loads</span>
        </div>
      </div>
    </div>
  );
}