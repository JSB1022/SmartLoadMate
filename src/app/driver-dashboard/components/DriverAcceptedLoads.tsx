'use client';
import React from 'react';
import { MapPin, Truck, ArrowRight, CheckCircle2 } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { Load, formatINR } from '@/lib/storage';

interface DriverAcceptedLoadsProps {
  loads: Load[];
  onMarkInTransit: (load: Load) => void;
  onMarkCompleted: (load: Load) => void;
}

export default function DriverAcceptedLoads({
  loads,
  onMarkInTransit,
  onMarkCompleted,
}: DriverAcceptedLoadsProps) {
  return (
    <div className="bg-white rounded-xl border border-[hsl(var(--border))] shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-[hsl(var(--border))]">
        <h3 className="text-base font-semibold text-[hsl(var(--foreground))]">
          My Active Loads
          <span className="ml-2 text-xs font-normal text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] px-2 py-0.5 rounded-full">
            {loads.length} loads
          </span>
        </h3>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">
          Update status as you progress through delivery
        </p>
      </div>

      <div className="divide-y divide-[hsl(var(--border))]">
        {loads.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <Truck size={28} className="mx-auto text-[hsl(var(--muted-foreground))] opacity-40 mb-2" />
            <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
              No active loads
            </p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
              Accept a load above to start delivering
            </p>
          </div>
        ) : (
          loads.map((load) => (
            <div
              key={`accepted-load-${load.id}`}
              className="px-5 py-4 hover:bg-[hsl(var(--muted))]/20 transition-colors duration-100"
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-3">
                  {/* Status indicator dot */}
                  <div className="mt-1 flex-shrink-0">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        load.status === 'In Transit' ?'bg-purple-500 animate-pulse' :'bg-blue-500'
                      }`}
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-semibold text-[#0f4c81]">
                        {load.bookingId}
                      </span>
                      <StatusBadge status={load.status} size="sm" />
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <MapPin size={13} className="text-[#f97316] flex-shrink-0" />
                      <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
                        {load.pickupLocation}
                      </span>
                      <ArrowRight size={13} className="text-[hsl(var(--muted-foreground))]" />
                      <span className="text-sm font-semibold text-[hsl(var(--foreground))]">
                        {load.dropLocation}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-[hsl(var(--muted-foreground))]">
                      <span>{load.cargoType}</span>
                      <span>·</span>
                      <span>{load.truckType}</span>
                      <span>·</span>
                      <span className="font-mono">{load.weightKg.toLocaleString('en-IN')} kg</span>
                    </div>
                    {load.acceptedDate && (
                      <p className="text-[11px] text-[hsl(var(--muted-foreground))] mt-1">
                        Accepted: <span className="font-mono">{load.acceptedDate}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <p className="text-base font-bold tabular-nums font-mono text-[hsl(var(--foreground))]">
                    {formatINR(load.priceINR)}
                  </p>
                  <div className="flex items-center gap-2">
                    {load.status === 'Accepted' && (
                      <button
                        onClick={() => onMarkInTransit(load)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition-all duration-150 active:scale-95"
                      >
                        <Truck size={13} />
                        Start Transit
                      </button>
                    )}
                    {load.status === 'In Transit' && (
                      <button
                        onClick={() => onMarkCompleted(load)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold transition-all duration-150 active:scale-95"
                      >
                        <CheckCircle2 size={13} />
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}