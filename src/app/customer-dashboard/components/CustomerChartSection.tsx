'use client';
import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { Load } from '@/lib/storage';

interface CustomerChartSectionProps {
  loads: Load[];
}

const weeklyData = [
  { day: '01 Apr', loads: 1, completed: 0 },
  { day: '02 Apr', loads: 2, completed: 1 },
  { day: '03 Apr', loads: 1, completed: 1 },
  { day: '04 Apr', loads: 3, completed: 0 },
  { day: '05 Apr', loads: 2, completed: 1 },
  { day: '06 Apr', loads: 1, completed: 0 },
  { day: '07 Apr', loads: 2, completed: 0 },
];

const routeData = [
  { route: 'HYD→BLR', count: 2, priceK: 38.5 },
  { route: 'MUM→PNE', count: 1, priceK: 8.5 },
  { route: 'DEL→JPR', count: 1, priceK: 22 },
  { route: 'CHN→CBE', count: 1, priceK: 18 },
  { route: 'HYD→MUM', count: 1, priceK: 47.5 },
  { route: 'PNE→NGP', count: 1, priceK: 19.5 },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomAreaTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[hsl(var(--border))] rounded-lg shadow-lg p-3 text-xs">
      <p className="font-semibold text-[hsl(var(--foreground))] mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={`tooltip-${p.name}`} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-[hsl(var(--muted-foreground))] capitalize">{p.name}:</span>
          <span className="font-semibold text-[hsl(var(--foreground))]">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

function CustomBarTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[hsl(var(--border))] rounded-lg shadow-lg p-3 text-xs">
      <p className="font-semibold text-[hsl(var(--foreground))] mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={`bar-tooltip-${p.name}`} className="flex items-center gap-2">
          <span className="text-[hsl(var(--muted-foreground))]">Avg Price:</span>
          <span className="font-semibold text-[hsl(var(--foreground))]">₹{p.value}K</span>
        </div>
      ))}
    </div>
  );
}

const BAR_COLORS = ['#0f4c81', '#1a6ab5', '#2980c9', '#f97316', '#fb923c', '#ea6c00'];

export default function CustomerChartSection({ loads }: CustomerChartSectionProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-2 gap-6">
      {/* Load volume area chart */}
      <div className="bg-white rounded-xl border border-[hsl(var(--border))] p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-[hsl(var(--foreground))]">
              Load Volume — Last 7 Days
            </h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
              Posted vs completed consignments
            </p>
          </div>
          <span className="text-xs font-mono bg-[hsl(var(--muted))] px-2 py-1 rounded text-[hsl(var(--muted-foreground))]">
            Apr 2026
          </span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={weeklyData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gradLoads" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0f4c81" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#0f4c81" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 88%)" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'hsl(215 15% 48%)' }} />
            <YAxis tick={{ fontSize: 11, fill: 'hsl(215 15% 48%)' }} allowDecimals={false} />
            <Tooltip content={<CustomAreaTooltip />} />
            <Area
              type="monotone"
              dataKey="loads"
              name="loads"
              stroke="#0f4c81"
              strokeWidth={2}
              fill="url(#gradLoads)"
            />
            <Area
              type="monotone"
              dataKey="completed"
              name="completed"
              stroke="#16a34a"
              strokeWidth={2}
              fill="url(#gradCompleted)"
            />
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-[#0f4c81] rounded" />
            <span className="text-xs text-[hsl(var(--muted-foreground))]">Posted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 bg-[#16a34a] rounded" />
            <span className="text-xs text-[hsl(var(--muted-foreground))]">Completed</span>
          </div>
        </div>
      </div>

      {/* Route price bar chart */}
      <div className="bg-white rounded-xl border border-[hsl(var(--border))] p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-[hsl(var(--foreground))]">
              Avg Price by Route
            </h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
              Freight cost in ₹ thousands per route
            </p>
          </div>
          <span className="text-xs font-mono bg-[hsl(var(--muted))] px-2 py-1 rounded text-[hsl(var(--muted-foreground))]">
            ₹K
          </span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={routeData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 88%)" vertical={false} />
            <XAxis dataKey="route" tick={{ fontSize: 10, fill: 'hsl(215 15% 48%)' }} />
            <YAxis tick={{ fontSize: 11, fill: 'hsl(215 15% 48%)' }} />
            <Tooltip content={<CustomBarTooltip />} />
            <Bar dataKey="priceK" radius={[4, 4, 0, 0]}>
              {routeData.map((entry, index) => (
                <Cell key={`bar-cell-${entry.route}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}