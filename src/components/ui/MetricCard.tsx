import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  trend?: { value: string; positive: boolean };
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

const variantStyles = {
  default: 'bg-white border-[hsl(var(--border))]',
  success: 'bg-[hsl(var(--success-bg))] border-green-200',
  warning: 'bg-[hsl(var(--warning-bg))] border-amber-200',
  danger: 'bg-[hsl(var(--danger-bg))] border-red-200',
  info: 'bg-[hsl(var(--info-bg))] border-blue-200',
};

const iconVariantStyles = {
  default: 'bg-[hsl(var(--muted))] text-[hsl(var(--primary))]',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-700',
};

export default function MetricCard({
  label,
  value,
  subtext,
  icon,
  trend,
  variant = 'default',
  className = '',
}: MetricCardProps) {
  return (
    <div
      className={`
        rounded-xl border p-5 flex flex-col gap-3 shadow-sm
        ${variantStyles[variant]}
        ${className}
      `}
    >
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconVariantStyles[variant]}`}>
          {icon}
        </div>
        {trend && (
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              trend.positive
                ? 'bg-green-100 text-green-700' :'bg-red-100 text-red-700'
            }`}
          >
            {trend.positive ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>
      <div>
        <p className="text-[13px] font-500 text-[hsl(var(--muted-foreground))] tracking-wide uppercase mb-1" style={{ letterSpacing: '0.04em', fontWeight: 500 }}>
          {label}
        </p>
        <p className="text-3xl font-bold tabular-nums text-[hsl(var(--foreground))] leading-tight">
          {value}
        </p>
        {subtext && (
          <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">{subtext}</p>
        )}
      </div>
    </div>
  );
}