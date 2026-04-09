'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Filter, Package, ArrowRight, Calendar, IndianRupee, Hash } from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import StatusBadge from '@/components/ui/StatusBadge';
import { getSession, getLoads, Load } from '@/lib/storage';

type FilterStatus = 'All' | Load['status'];

const STATUS_FILTERS: FilterStatus[] = ['All', 'Posted', 'Pending', 'Accepted', 'In Transit', 'Completed', 'Rejected'];

export default function MyBookingsContent() {
  const router = useRouter();
  const [loads, setLoads] = useState<Load[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('All');
  const [sortField, setSortField] = useState<'postedDate' | 'priceINR' | 'bookingId'>('postedDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const session = getSession();
    if (!session) {
      router.push('/sign-up-login-screen');
      return;
    }
    if (session.role !== 'customer') {
      router.push('/driver-dashboard');
      return;
    }
    const allLoads = getLoads();
    const customerLoads = allLoads.filter((l) => l.customerId === session.id);
    setLoads(customerLoads);
  }, [router]);

  const filtered = loads
    .filter((l) => {
      const matchStatus = statusFilter === 'All' || l.status === statusFilter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        l.bookingId.toLowerCase().includes(q) ||
        l.pickupLocation.toLowerCase().includes(q) ||
        l.dropLocation.toLowerCase().includes(q) ||
        l.cargoType.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    })
    .sort((a, b) => {
      let valA: string | number = '';
      let valB: string | number = '';
      if (sortField === 'priceINR') {
        valA = a.priceINR;
        valB = b.priceINR;
      } else if (sortField === 'bookingId') {
        valA = a.bookingId;
        valB = b.bookingId;
      } else {
        // Sort by postedDate (DD/MM/YYYY)
        const parseDate = (d: string) => {
          const [dd, mm, yyyy] = d.split('/');
          return new Date(`${yyyy}-${mm}-${dd}`).getTime();
        };
        valA = parseDate(a.postedDate);
        valB = parseDate(b.postedDate);
      }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const SortIcon = ({ field }: { field: typeof sortField }) => (
    <span className="ml-1 text-gray-400 inline-block">
      {sortField === field ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );

  const statusCounts = loads.reduce<Record<string, number>>((acc, l) => {
    acc[l.status] = (acc[l.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <AppLayout role="customer">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
        <p className="text-sm text-gray-500 mt-1">Track all your posted loads and their current status</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {(['All', 'Pending', 'Accepted', 'In Transit', 'Completed', 'Rejected'] as FilterStatus[]).map((s) => {
          const count = s === 'All' ? loads.length : (statusCounts[s] || 0);
          const isActive = statusFilter === s;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-xl border p-3 text-left transition-all duration-150 ${
                isActive
                  ? 'border-[#0f4c81] bg-[#0f4c81]/5 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              <p className={`text-xl font-bold ${isActive ? 'text-[#0f4c81]' : 'text-gray-800'}`}>{count}</p>
              <p className={`text-xs mt-0.5 ${isActive ? 'text-[#0f4c81]/70' : 'text-gray-500'}`}>{s === 'All' ? 'Total' : s}</p>
            </button>
          );
        })}
      </div>

      {/* Filters Row */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-4">
        <div className="flex flex-col sm:flex-row gap-3 p-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by Booking ID, route, or cargo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 focus:border-[#0f4c81]"
            />
          </div>
          {/* Status Filter */}
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as FilterStatus)}
              className="pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 focus:border-[#0f4c81] bg-white appearance-none cursor-pointer"
            >
              {STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-t border-gray-100 bg-gray-50">
                <th
                  className="text-left px-4 py-3 font-semibold text-gray-600 cursor-pointer select-none whitespace-nowrap"
                  onClick={() => handleSort('bookingId')}
                >
                  <span className="flex items-center gap-1">
                    <Hash size={13} className="text-gray-400" />
                    Booking ID
                    <SortIcon field="bookingId" />
                  </span>
                </th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Route</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Cargo</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Status</th>
                <th
                  className="text-left px-4 py-3 font-semibold text-gray-600 cursor-pointer select-none whitespace-nowrap"
                  onClick={() => handleSort('priceINR')}
                >
                  <span className="flex items-center gap-1">
                    <IndianRupee size={13} className="text-gray-400" />
                    Price
                    <SortIcon field="priceINR" />
                  </span>
                </th>
                <th
                  className="text-left px-4 py-3 font-semibold text-gray-600 cursor-pointer select-none whitespace-nowrap"
                  onClick={() => handleSort('postedDate')}
                >
                  <span className="flex items-center gap-1">
                    <Calendar size={13} className="text-gray-400" />
                    Date
                    <SortIcon field="postedDate" />
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <Package size={40} className="text-gray-300" />
                      <p className="font-medium text-gray-500">No bookings found</p>
                      <p className="text-xs">
                        {search || statusFilter !== 'All' ?'Try adjusting your search or filter' :'Post your first load to get started'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((load) => (
                  <tr key={load.id} className="hover:bg-gray-50/60 transition-colors duration-100">
                    {/* Booking ID */}
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs font-semibold text-[#0f4c81] bg-[#0f4c81]/8 px-2 py-1 rounded">
                        {load.bookingId}
                      </span>
                    </td>
                    {/* Route */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 text-gray-800 font-medium">
                        <span className="truncate max-w-[90px]">{load.pickupLocation}</span>
                        <ArrowRight size={13} className="text-gray-400 flex-shrink-0" />
                        <span className="truncate max-w-[90px]">{load.dropLocation}</span>
                      </div>
                    </td>
                    {/* Cargo */}
                    <td className="px-4 py-3.5">
                      <div className="text-gray-700">{load.cargoType}</div>
                      <div className="text-xs text-gray-400">{load.truckType}</div>
                    </td>
                    {/* Status */}
                    <td className="px-4 py-3.5">
                      <StatusBadge status={load.status} size="sm" />
                    </td>
                    {/* Price */}
                    <td className="px-4 py-3.5">
                      <span className="font-semibold text-gray-800">
                        ₹{load.priceINR.toLocaleString('en-IN')}
                      </span>
                    </td>
                    {/* Date */}
                    <td className="px-4 py-3.5">
                      <div className="text-gray-700">{load.postedDate}</div>
                      {load.completedDate && (
                        <div className="text-xs text-green-600">Done: {load.completedDate}</div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer count */}
        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {loads.length} booking{loads.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
