'use client';
import React from 'react';
import { Package, Truck, CheckCircle2, AlertTriangle } from 'lucide-react';
import MetricCard from '@/components/ui/MetricCard';
import { Load } from '@/lib/storage';

interface CustomerKpiCardsProps {
  loads: Load[];
}

export default function CustomerKpiCards({ loads }: CustomerKpiCardsProps) {
  const total = loads.length;
  const active = loads.filter((l) =>
    ['Posted', 'Pending', 'Accepted', 'In Transit'].includes(l.status)
  ).length;
  const completed = loads.filter((l) => l.status === 'Completed').length;
  const pending = loads.filter((l) => l.status === 'Pending').length;

  // Grid plan: 4 cards → 4-col single row (2×2 on md, 4-col on xl)
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
      <MetricCard
        label="Total Consignments"
        value={total}
        subtext="All time posted loads"
        icon={<Package size={20} />}
        variant="default"
        trend={{ value: '+2 this week', positive: true }}
      />
      <MetricCard
        label="Active Loads"
        value={active}
        subtext="Currently in progress"
        icon={<Truck size={20} />}
        variant="info"
        trend={{ value: 'Live now', positive: true }}
      />
      <MetricCard
        label="Completed"
        value={completed}
        subtext="Successfully delivered"
        icon={<CheckCircle2 size={20} />}
        variant="success"
        trend={{ value: `${total > 0 ? Math.round((completed / total) * 100) : 0}% rate`, positive: true }}
      />
      <MetricCard
        label="Awaiting Driver"
        value={pending}
        subtext={pending > 0 ? 'Needs attention' : 'All loads assigned'}
        icon={<AlertTriangle size={20} />}
        variant={pending > 0 ? 'warning' : 'default'}
        trend={pending > 0 ? { value: 'Action needed', positive: false } : undefined}
      />
    </div>
  );
}