'use client';
import React from 'react';
import { MapPin, Clock, CheckCircle2, XCircle, Truck, Package } from 'lucide-react';
import { Load } from '@/lib/storage';

interface CustomerRecentActivityProps {
  loads: Load[];
}

interface ActivityItem {
  id: string;
  icon: React.ReactNode;
  iconBg: string;
  message: string;
  detail: string;
  time: string;
}

function getActivityItems(loads: Load[]): ActivityItem[] {
  const items: ActivityItem[] = [];

  const sorted = [...loads].sort((a, b) => {
    const dateA = a.completedDate || a.acceptedDate || a.postedDate;
    const dateB = b.completedDate || b.acceptedDate || b.postedDate;
    return dateB.localeCompare(dateA);
  });

  sorted.slice(0, 6).forEach((load) => {
    if (load.status === 'Completed') {
      items.push({
        id: `act-completed-${load.id}`,
        icon: <CheckCircle2 size={14} />,
        iconBg: 'bg-green-100 text-green-700',
        message: `Load ${load.bookingId} delivered`,
        detail: `${load.pickupLocation} → ${load.dropLocation}`,
        time: load.completedDate || load.postedDate,
      });
    } else if (load.status === 'In Transit') {
      items.push({
        id: `act-transit-${load.id}`,
        icon: <Truck size={14} />,
        iconBg: 'bg-purple-100 text-purple-700',
        message: `${load.bookingId} in transit`,
        detail: `En route to ${load.dropLocation}`,
        time: load.acceptedDate || load.postedDate,
      });
    } else if (load.status === 'Accepted') {
      items.push({
        id: `act-accepted-${load.id}`,
        icon: <MapPin size={14} />,
        iconBg: 'bg-blue-100 text-blue-700',
        message: `Driver assigned for ${load.bookingId}`,
        detail: `${load.cargoType} · ${load.truckType}`,
        time: load.acceptedDate || load.postedDate,
      });
    } else if (load.status === 'Pending' || load.status === 'Posted') {
      items.push({
        id: `act-pending-${load.id}`,
        icon: <Clock size={14} />,
        iconBg: 'bg-amber-100 text-amber-700',
        message: `${load.bookingId} awaiting driver`,
        detail: `${load.pickupLocation} → ${load.dropLocation}`,
        time: load.postedDate,
      });
    } else if (load.status === 'Rejected') {
      items.push({
        id: `act-rejected-${load.id}`,
        icon: <XCircle size={14} />,
        iconBg: 'bg-red-100 text-red-700',
        message: `${load.bookingId} was rejected`,
        detail: `${load.cargoType} load not accepted`,
        time: load.postedDate,
      });
    }
  });

  return items;
}

export default function CustomerRecentActivity({ loads }: CustomerRecentActivityProps) {
  const activities = getActivityItems(loads);

  return (
    <div className="bg-white rounded-xl border border-[hsl(var(--border))] shadow-sm overflow-hidden h-full">
      <div className="px-5 py-4 border-b border-[hsl(var(--border))]">
        <h3 className="text-base font-semibold text-[hsl(var(--foreground))]">Recent Activity</h3>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">Latest updates on your loads</p>
      </div>

      <div className="divide-y divide-[hsl(var(--border))]">
        {activities.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <Package size={28} className="mx-auto text-[hsl(var(--muted-foreground))] opacity-40 mb-2" />
            <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">No activity yet</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Post your first load to see updates here</p>
          </div>
        ) : (
          activities.map((item) => (
            <div key={item.id} className="px-5 py-3.5 flex items-start gap-3 hover:bg-[hsl(var(--muted))]/30 transition-colors duration-100">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${item.iconBg}`}>
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[hsl(var(--foreground))] truncate">{item.message}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))] truncate mt-0.5">{item.detail}</p>
              </div>
              <span className="text-[10px] font-mono text-[hsl(var(--muted-foreground))] flex-shrink-0 mt-0.5">
                {item.time}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}