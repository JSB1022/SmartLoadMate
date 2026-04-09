'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppLayout from '@/components/AppLayout';
import { getSession, getLoads, initializeStorage, Load } from '@/lib/storage';
import CustomerKpiCards from './CustomerKpiCards.tsx';
import CustomerLoadsTable from './CustomerLoadsTable.tsx';
import CustomerRecentActivity from './CustomerRecentActivity.tsx';
import CustomerChartSection from './CustomerChartSection.tsx';
import { PackagePlus, RefreshCw } from 'lucide-react';

export default function CustomerDashboardContent() {
  const router = useRouter();
  const [loads, setLoads] = useState<Load[]>([]);
  const [userName, setUserName] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeStorage();
    const session = getSession();
    if (!session || session.role !== 'customer') {
      router.replace('/sign-up-login-screen');
      return;
    }
    setUserName(session.name);
    // Backend integration point: GET /api/loads?customerId=session.id
    const allLoads = getLoads();
    const myLoads = allLoads.filter((l) => l.customerId === session.id);
    setLoads(myLoads);
    setLastUpdated(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    setLoading(false);
  }, [router]);

  const refreshLoads = () => {
    setLoading(true);
    setTimeout(() => {
      const allLoads = getLoads();
      const session = getSession();
      if (session) {
        const myLoads = allLoads.filter((l) => l.customerId === session.id);
        setLoads(myLoads);
        setLastUpdated(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
      }
      setLoading(false);
    }, 500);
  };

  if (loading) {
    return (
      <AppLayout role="customer">
        <CustomerDashboardSkeleton />
      </AppLayout>
    );
  }

  const firstName = userName.split(' ')[0];

  return (
    <AppLayout role="customer">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
            Welcome back, {firstName} 👋
          </h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
            Sai Logistics · Customer Portal ·{' '}
            <span className="font-mono text-xs">
              Last updated: {lastUpdated}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refreshLoads}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[hsl(var(--border))] text-sm text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] transition-colors duration-150"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <button
            onClick={() => router.push('/post-load')}
            className="flex items-center gap-2 px-4 py-2 bg-[#0f4c81] hover:bg-[#1a6ab5] text-white text-sm font-semibold rounded-lg transition-all duration-150 active:scale-95"
          >
            <PackagePlus size={16} />
            Post New Load
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <CustomerKpiCards loads={loads} />

      {/* Charts */}
      <div className="mt-6">
        <CustomerChartSection loads={loads} />
      </div>

      {/* Main table + activity */}
      <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <CustomerLoadsTable loads={loads} onRefresh={refreshLoads} />
        </div>
        <div>
          <CustomerRecentActivity loads={loads} />
        </div>
      </div>
    </AppLayout>
  );
}

function CustomerDashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <div className="h-7 w-64 bg-[hsl(var(--muted))] rounded-lg" />
          <div className="h-4 w-48 bg-[hsl(var(--muted))] rounded" />
        </div>
        <div className="h-9 w-36 bg-[hsl(var(--muted))] rounded-lg" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['sk-card-1', 'sk-card-2', 'sk-card-3'].map((key) => (
          <div key={key} className="h-32 bg-[hsl(var(--muted))] rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 bg-[hsl(var(--muted))] rounded-xl" />
        <div className="h-64 bg-[hsl(var(--muted))] rounded-xl" />
      </div>
      <div className="h-80 bg-[hsl(var(--muted))] rounded-xl" />
    </div>
  );
}