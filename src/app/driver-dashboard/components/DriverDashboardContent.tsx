'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppLayout from '@/components/AppLayout';
import {
  getSession,
  getLoads,
  initializeStorage,
  Load,
  AVAILABLE_LOADS,
  updateLoadStatus,
  formatINR,
} from '@/lib/storage';
import DriverEarningsCards from './DriverEarningsCards';
import DriverAvailableLoads from './DriverAvailableLoads';
import DriverAcceptedLoads from './DriverAcceptedLoads';
import DriverCompletedHistory from './DriverCompletedHistory';
import DriverEarningsChart from './DriverEarningsChart';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function DriverDashboardContent() {
  const router = useRouter();
  const [driverName, setDriverName] = useState('');
  const [driverId, setDriverId] = useState('');
  const [availableLoads, setAvailableLoads] = useState<Load[]>([]);
  const [acceptedLoads, setAcceptedLoads] = useState<Load[]>([]);
  const [completedLoads, setCompletedLoads] = useState<Load[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = (id: string) => {
    const allLoads = getLoads();
    const myAccepted = allLoads.filter(
      (l) => l.driverId === id && ['Accepted', 'In Transit'].includes(l.status)
    );
    const myCompleted = allLoads.filter(
      (l) => l.driverId === id && l.status === 'Completed'
    );
    // Backend integration point: GET /api/loads/available?driverId=id&status=Posted
    const avl = AVAILABLE_LOADS.filter((l) => l.status === 'Posted');
    setAvailableLoads(avl);
    setAcceptedLoads(myAccepted);
    setCompletedLoads(myCompleted);
  };

  useEffect(() => {
    initializeStorage();
    const session = getSession();
    if (!session || session.role !== 'driver') {
      router.replace('/sign-up-login-screen');
      return;
    }
    setDriverName(session.name);
    setDriverId(session.id);
    loadData(session.id);
    setLoading(false);
  }, [router]);

  const handleAcceptLoad = (load: Load) => {
    // Backend integration point: POST /api/loads/accept { loadId, driverId }
    updateLoadStatus(load.id, 'Accepted', driverId);
    setAvailableLoads((prev) => prev.filter((l) => l.id !== load.id));
    setAcceptedLoads((prev) => [...prev, { ...load, status: 'Accepted', driverId }]);
    toast.success(`Load ${load.bookingId} accepted! Pickup from ${load.pickupLocation}`);
  };

  const handleRejectLoad = (load: Load) => {
    setAvailableLoads((prev) => prev.filter((l) => l.id !== load.id));
    toast.info(`Load ${load.bookingId} skipped.`);
  };

  const handleMarkInTransit = (load: Load) => {
    updateLoadStatus(load.id, 'In Transit');
    setAcceptedLoads((prev) =>
      prev.map((l) => (l.id === load.id ? { ...l, status: 'In Transit' } : l))
    );
    toast.success(`${load.bookingId} marked as In Transit 🚛`);
  };

  const handleMarkCompleted = (load: Load) => {
    updateLoadStatus(load.id, 'Completed');
    setAcceptedLoads((prev) => prev.filter((l) => l.id !== load.id));
    setCompletedLoads((prev) => [...prev, { ...load, status: 'Completed' }]);
    toast.success(`${load.bookingId} delivered! ₹${formatINR(load.priceINR)} earned 🎉`);
  };

  const handleRefresh = () => {
    if (driverId) loadData(driverId);
    toast.info('Dashboard refreshed');
  };

  if (loading) {
    return (
      <AppLayout role="driver">
        <DriverDashboardSkeleton />
      </AppLayout>
    );
  }

  const firstName = driverName.split(' ')[0];
  const totalEarned = completedLoads.reduce((sum, l) => sum + l.priceINR, 0);
  const pendingPayout = acceptedLoads.reduce((sum, l) => sum + l.priceINR, 0);
  const avgPerLoad = completedLoads.length > 0 ? totalEarned / completedLoads.length : 0;

  return (
    <AppLayout role="driver">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
            Namaste, {firstName} 🙏
          </h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
            Bharat Transport ·Driver Portal ·{' '}
            <span className="font-mono text-xs">
              {availableLoads.length} loads available nearby
            </span>
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[hsl(var(--border))] text-sm text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] transition-colors duration-150"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Earnings KPI cards */}
      <DriverEarningsCards
        totalEarned={totalEarned}
        pendingPayout={pendingPayout}
        avgPerLoad={avgPerLoad}
        completedCount={completedLoads.length}
      />

      {/* Earnings chart */}
      <div className="mt-6">
        <DriverEarningsChart completedLoads={completedLoads} />
      </div>

      {/* Available loads */}
      <div className="mt-6">
        <DriverAvailableLoads
          loads={availableLoads}
          onAccept={handleAcceptLoad}
          onReject={handleRejectLoad}
        />
      </div>

      {/* Accepted / In Transit loads */}
      <div className="mt-6">
        <DriverAcceptedLoads
          loads={acceptedLoads}
          onMarkInTransit={handleMarkInTransit}
          onMarkCompleted={handleMarkCompleted}
        />
      </div>

      {/* Completed history */}
      <div className="mt-6">
        <DriverCompletedHistory loads={completedLoads} />
      </div>
    </AppLayout>
  );
}

function DriverDashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <div className="h-7 w-56 bg-[hsl(var(--muted))] rounded-lg" />
          <div className="h-4 w-44 bg-[hsl(var(--muted))] rounded" />
        </div>
        <div className="h-9 w-28 bg-[hsl(var(--muted))] rounded-lg" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['sk-drv-1', 'sk-drv-2', 'sk-drv-3'].map((key) => (
          <div key={key} className="h-32 bg-[hsl(var(--muted))] rounded-xl" />
        ))}
      </div>
      <div className="h-56 bg-[hsl(var(--muted))] rounded-xl" />
      <div className="h-72 bg-[hsl(var(--muted))] rounded-xl" />
      <div className="h-64 bg-[hsl(var(--muted))] rounded-xl" />
    </div>
  );
}