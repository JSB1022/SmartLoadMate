import React from 'react';

type LoadStatus = 'Posted' | 'Pending' | 'Accepted' | 'In Transit' | 'Completed' | 'Rejected';

interface StatusBadgeProps {
  status: LoadStatus;
  size?: 'sm' | 'md';
}

const statusConfig: Record<LoadStatus, { className: string; dot: string; label: string }> = {
  Posted: {
    className: 'badge-pending',
    dot: 'bg-amber-500',
    label: 'Posted',
  },
  Pending: {
    className: 'badge-pending',
    dot: 'bg-amber-500',
    label: 'Pending',
  },
  Accepted: {
    className: 'badge-accepted',
    dot: 'bg-blue-600',
    label: 'Accepted',
  },
  'In Transit': {
    className: 'badge-intransit',
    dot: 'bg-purple-600',
    label: 'In Transit',
  },
  Completed: {
    className: 'badge-completed',
    dot: 'bg-green-600',
    label: 'Completed',
  },
  Rejected: {
    className: 'badge-rejected',
    dot: 'bg-red-500',
    label: 'Rejected',
  },
};

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 font-medium rounded-full
        ${config.className}
        ${size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1'}
      `}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />
      {config.label}
    </span>
  );
}