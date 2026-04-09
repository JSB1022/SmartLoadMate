'use client';
import React, { useState } from 'react';
import { CheckCircle2, ChevronUp, ChevronDown, History } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { Load, formatINR } from '@/lib/storage';

interface DriverCompletedHistoryProps {
  loads: Load[];
}

export default function DriverCompletedHistory({ loads }: DriverCompletedHistoryProps) {
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const sorted = [...loads].sort((a, b) => {
    const da = a.completedDate || a.postedDate;
    const db = b.completedDate || b.postedDate;
    return sortDir === 'desc' ? db.localeCompare(da) : da.localeCompare(db);
  });

  const totalEarned = loads.reduce((s, l) => s + l.priceINR, 0);

  return (
    <div className="bg-white rounded-xl border border-[hsl(var(--border))] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[hsl(var(--border))]">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-base font-semibold text-[hsl(var(--foreground))]">
              Delivery History
              <span className="ml-2 text-xs font-normal text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] px-2 py-0.5 rounded-full">
                {loads.length} completed
              </span>
            </h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
              All successfully delivered consignments
            </p>
          </div>
          {loads.length > 0 && (
            <div className="text-right">
              <p className="text-xs text-[hsl(var(--muted-foreground))]">Total earned</p>
              <p className="text-base font-bold font-mono tabular-nums text-green-700">
                {formatINR(totalEarned)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm min-w-[600px]">
          <thead>
            <tr className="bg-[hsl(var(--muted))] border-b border-[hsl(var(--border))]">
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider">
                Booking ID
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider">
                Route
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider">
                Cargo
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider">
                Status
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider">
                Earned
              </th>
              <th
                className="text-left px-4 py-3 text-[11px] font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider cursor-pointer hover:text-[hsl(var(--foreground))] select-none"
                onClick={() => setSortDir(sortDir === 'asc' ? 'desc' : 'asc')}
              >
                <div className="flex items-center gap-1">
                  Delivered
                  {sortDir === 'desc' ? <ChevronDown size={12} className="text-[#0f4c81]" /> : <ChevronUp size={12} className="text-[#0f4c81]" />}
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <History size={28} className="mx-auto text-[hsl(var(--muted-foreground))] opacity-40 mb-2" />
                  <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
                    No deliveries yet
                  </p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
                    Complete your first delivery to see earnings history
                  </p>
                </td>
              </tr>
            ) : (
              sorted.map((load, idx) => (
                <tr
                  key={`completed-row-${load.id}`}
                  className={`border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]/40 transition-colors duration-100 ${idx % 2 === 1 ? 'bg-[hsl(var(--muted))]/15' : ''}`}
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-semibold text-[#0f4c81]">
                      {load.bookingId}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium text-[hsl(var(--foreground))] whitespace-nowrap">
                      {load.pickupLocation} → {load.dropLocation}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[hsl(var(--foreground))]">{load.cargoType}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={load.status} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-bold text-green-700 tabular-nums">
                      {formatINR(load.priceINR)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-mono text-[hsl(var(--muted-foreground))]">
                      {load.completedDate || '—'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer summary */}
      {loads.length > 0 && (
        <div className="px-5 py-3 border-t border-[hsl(var(--border))] bg-green-50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-green-700">
            <CheckCircle2 size={14} />
            <span className="font-semibold">{loads.length} loads delivered successfully</span>
          </div>
          <span className="text-xs font-bold font-mono text-green-800 tabular-nums">
            {formatINR(totalEarned)} total
          </span>
        </div>
      )}
    </div>
  );
}