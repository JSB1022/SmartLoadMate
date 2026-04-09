'use client';
import React from 'react';
import { IndianRupee, Clock, TrendingUp, Package } from 'lucide-react';
import MetricCard from '@/components/ui/MetricCard';
import { formatINR } from '@/lib/storage';

interface DriverEarningsCardsProps {
  totalEarned: number;
  pendingPayout: number;
  avgPerLoad: number;
  completedCount: number;
}

export default function DriverEarningsCards({
  totalEarned,
  pendingPayout,
  avgPerLoad,
  completedCount,
}: DriverEarningsCardsProps) {
  // Grid plan: 4 cards → grid-cols-4 on xl, 2×2 on md, single on sm
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
      <MetricCard
        label="Total Earned"
        value={formatINR(totalEarned)}
        subtext={`Across ${completedCount} delivered loads`}
        icon={<IndianRupee size={20} />}
        variant="success"
        trend={{ value: '+₹19.5K this week', positive: true }}
      />
      <MetricCard
        label="Pending Payout"
        value={formatINR(pendingPayout)}
        subtext="From accepted loads in progress"
        icon={<Clock size={20} />}
        variant={pendingPayout > 0 ? 'warning' : 'default'}
        trend={pendingPayout > 0 ? { value: 'Awaiting delivery', positive: false } : undefined}
      />
      <MetricCard
        label="Avg per Load"
        value={formatINR(Math.round(avgPerLoad))}
        subtext="Average freight earnings"
        icon={<TrendingUp size={20} />}
        variant="info"
        trend={{ value: 'Above market avg', positive: true }}
      />
      <MetricCard
        label="Loads Completed"
        value={completedCount}
        subtext="Total successful deliveries"
        icon={<Package size={20} />}
        variant="default"
        trend={{ value: '+1 this week', positive: true }}
      />
    </div>
  );
}