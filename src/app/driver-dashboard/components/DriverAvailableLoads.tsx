'use client';
import React, { useState } from 'react';
import { MapPin, Package, Truck, Weight, CheckCircle, XCircle, ChevronDown, ChevronUp, Filter,  } from 'lucide-react';
import { Load, formatINR } from '@/lib/storage';

interface DriverAvailableLoadsProps {
  loads: Load[];
  onAccept: (load: Load) => void;
  onReject: (load: Load) => void;
}

const cargoIcons: Record<string, string> = {
  Steel: '⚙️',
  Cement: '🏗️',
  'Rice Bags': '🌾',
  Electronics: '📦',
  Furniture: '🛋️',
};

export default function DriverAvailableLoads({
  loads,
  onAccept,
  onReject,
}: DriverAvailableLoadsProps) {
  const [truckFilter, setTruckFilter] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const truckTypes = ['All', 'Mini Truck', 'Lorry', 'Container Truck'];

  const filtered =
    truckFilter === 'All' ? loads : loads.filter((l) => l.truckType === truckFilter);

  const handleAccept = (load: Load) => {
    setAcceptingId(load.id);
    setTimeout(() => {
      onAccept(load);
      setAcceptingId(null);
    }, 600);
  };

  return (
    <div className="bg-white rounded-xl border border-[hsl(var(--border))] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[hsl(var(--border))]">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-base font-semibold text-[hsl(var(--foreground))]">
              Available Loads
              {filtered.length > 0 && (
                <span className="ml-2 text-xs font-normal bg-[#f97316]/10 text-[#f97316] border border-[#f97316]/20 px-2 py-0.5 rounded-full">
                  {filtered.length} new
                </span>
              )}
            </h3>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
              Loads posted by customers — accept to start delivery
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Filter size={13} className="text-[hsl(var(--muted-foreground))]" />
            <div className="flex gap-1">
              {truckTypes.map((t) => (
                <button
                  key={`truck-filter-${t}`}
                  onClick={() => setTruckFilter(t)}
                  className={`text-xs px-2.5 py-1 rounded-full font-medium transition-all duration-150 whitespace-nowrap ${
                    truckFilter === t
                      ? 'bg-[#f97316] text-white'
                      : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--border))]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Load cards */}
      <div className="divide-y divide-[hsl(var(--border))]">
        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Truck size={32} className="mx-auto text-[hsl(var(--muted-foreground))] opacity-40 mb-3" />
            <p className="text-sm font-semibold text-[hsl(var(--muted-foreground))]">
              No available loads right now
            </p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
              New loads will appear here as customers post them
            </p>
          </div>
        ) : (
          filtered.map((load) => {
            const isExpanded = expandedId === load.id;
            const isAccepting = acceptingId === load.id;
            return (
              <div
                key={`avl-load-${load.id}`}
                className="px-5 py-4 hover:bg-[hsl(var(--muted))]/30 transition-colors duration-100"
              >
                <div className="flex items-start gap-4">
                  {/* Cargo emoji */}
                  <div className="w-10 h-10 rounded-xl bg-[hsl(var(--muted))] flex items-center justify-center text-xl flex-shrink-0">
                    {cargoIcons[load.cargoType] || '📦'}
                  </div>

                  {/* Main info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-[#0f4c81]">
                            {load.bookingId}
                          </span>
                          <span className="text-xs bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] px-2 py-0.5 rounded-full">
                            {load.truckType}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <MapPin size={13} className="text-[#f97316] flex-shrink-0" />
                          <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
                            {load.pickupLocation}
                          </span>
                          <span className="text-[hsl(var(--muted-foreground))] text-sm">→</span>
                          <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
                            {load.dropLocation}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                          <span className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
                            <Package size={12} />
                            {load.cargoType}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
                            <Weight size={12} />
                            {load.weightKg.toLocaleString('en-IN')} kg
                          </span>
                          <span className="text-xs text-[hsl(var(--muted-foreground))]">
                            Posted: {load.postedDate}
                          </span>
                        </div>
                      </div>

                      {/* Price + actions */}
                      <div className="flex flex-col items-end gap-2">
                        <div className="text-right">
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">Freight</p>
                          <p className="text-lg font-bold tabular-nums text-[hsl(var(--foreground))] font-mono">
                            {formatINR(load.priceINR)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onReject(load)}
                            title="Skip this load"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-all duration-150 active:scale-95"
                          >
                            <XCircle size={14} />
                            Skip
                          </button>
                          <button
                            onClick={() => handleAccept(load)}
                            disabled={isAccepting}
                            title="Accept this load"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0f4c81] hover:bg-[#1a6ab5] text-white text-xs font-semibold transition-all duration-150 active:scale-95 disabled:opacity-60"
                          >
                            {isAccepting ? (
                              <>
                                <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Accepting...
                              </>
                            ) : (
                              <>
                                <CheckCircle size={14} />
                                Accept
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Expand toggle */}
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : load.id)}
                      className="mt-2 flex items-center gap-1 text-xs text-[hsl(var(--primary))] hover:underline"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp size={12} /> Hide details
                        </>
                      ) : (
                        <>
                          <ChevronDown size={12} /> View details
                        </>
                      )}
                    </button>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="mt-3 p-3 bg-[hsl(var(--muted))] rounded-lg grid grid-cols-2 sm:grid-cols-3 gap-3 animate-slide-up">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                            Estimated Value
                          </p>
                          <p className="text-sm font-bold text-[hsl(var(--foreground))] font-mono tabular-nums mt-0.5">
                            {formatINR(load.estimatedValueINR)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                            Truck Required
                          </p>
                          <p className="text-sm font-semibold text-[hsl(var(--foreground))] mt-0.5">
                            {load.truckType}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                            Cargo Weight
                          </p>
                          <p className="text-sm font-semibold text-[hsl(var(--foreground))] font-mono mt-0.5">
                            {load.weightKg.toLocaleString('en-IN')} kg
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}