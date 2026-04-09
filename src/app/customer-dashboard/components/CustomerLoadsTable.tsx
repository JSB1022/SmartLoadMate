'use client';
import React, { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown, Eye, MoreHorizontal } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { Load, formatINR } from '@/lib/storage';

interface CustomerLoadsTableProps {
  loads: Load[];
  onRefresh: () => void;
}

type SortField = 'bookingId' | 'pickupLocation' | 'cargoType' | 'status' | 'priceINR' | 'postedDate';
type SortDir = 'asc' | 'desc';

export default function CustomerLoadsTable({ loads, onRefresh }: CustomerLoadsTableProps) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('postedDate');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const statuses = ['All', 'Posted', 'Pending', 'Accepted', 'In Transit', 'Completed', 'Rejected'];

  const filtered = useMemo(() => {
    return loads
      .filter((l) => {
        const matchSearch =
          l.bookingId.toLowerCase().includes(search.toLowerCase()) ||
          l.pickupLocation.toLowerCase().includes(search.toLowerCase()) ||
          l.dropLocation.toLowerCase().includes(search.toLowerCase()) ||
          l.cargoType.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'All' || l.status === statusFilter;
        return matchSearch && matchStatus;
      })
      .sort((a, b) => {
        let aVal = a[sortField] as string | number;
        let bVal = b[sortField] as string | number;
        if (typeof aVal === 'string') aVal = aVal.toLowerCase();
        if (typeof bVal === 'string') bVal = bVal.toLowerCase();
        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
  }, [loads, search, sortField, sortDir, statusFilter]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronUp size={12} className="text-[hsl(var(--muted-foreground))] opacity-40" />;
    return sortDir === 'asc' ? (
      <ChevronUp size={12} className="text-[#0f4c81]" />
    ) : (
      <ChevronDown size={12} className="text-[#0f4c81]" />
    );
  };

  return (
    <div className="bg-white rounded-xl border border-[hsl(var(--border))] shadow-sm overflow-hidden">
      {/* Table header */}
      <div className="px-5 py-4 border-b border-[hsl(var(--border))]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-[hsl(var(--foreground))]">
            My Consignments
            <span className="ml-2 text-xs font-normal text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] px-2 py-0.5 rounded-full">
              {filtered.length} loads
            </span>
          </h3>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
              <input
                type="text"
                placeholder="Search loads..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-8 pr-3 py-1.5 border border-[hsl(var(--border))] rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] w-44"
              />
            </div>
          </div>
        </div>

        {/* Status filters */}
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {statuses.map((s) => (
            <button
              key={`filter-${s}`}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`text-xs px-2.5 py-1 rounded-full font-medium transition-all duration-150 ${
                statusFilter === s
                  ? 'bg-[#0f4c81] text-white'
                  : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--border))]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm min-w-[700px]">
          <thead>
            <tr className="bg-[hsl(var(--muted))] border-b border-[hsl(var(--border))]">
              {[
                { label: 'Booking ID', field: 'bookingId' as SortField },
                { label: 'Route', field: 'pickupLocation' as SortField },
                { label: 'Cargo', field: 'cargoType' as SortField },
                { label: 'Truck', field: null },
                { label: 'Weight', field: null },
                { label: 'Status', field: 'status' as SortField },
                { label: 'Price (₹)', field: 'priceINR' as SortField },
                { label: 'Posted Date', field: 'postedDate' as SortField },
                { label: '', field: null },
              ].map((col, idx) => (
                <th
                  key={`th-${idx}`}
                  className={`text-left px-4 py-3 text-[11px] font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider whitespace-nowrap ${col.field ? 'cursor-pointer hover:text-[hsl(var(--foreground))] select-none' : ''}`}
                  onClick={() => col.field && handleSort(col.field)}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.field && <SortIcon field={col.field} />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center gap-2 text-[hsl(var(--muted-foreground))]">
                    <Search size={28} className="opacity-40" />
                    <p className="text-sm font-medium">No consignments found</p>
                    <p className="text-xs">Try adjusting your search or filter</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginated.map((load, rowIdx) => (
                <tr
                  key={`load-row-${load.id}`}
                  className={`border-b border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]/50 transition-colors duration-100 ${rowIdx % 2 === 1 ? 'bg-[hsl(var(--muted))]/20' : ''}`}
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-semibold text-[#0f4c81]">
                      {load.bookingId}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-[hsl(var(--foreground))] text-xs whitespace-nowrap">
                      {load.pickupLocation} → {load.dropLocation}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[hsl(var(--foreground))]">{load.cargoType}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[hsl(var(--muted-foreground))] whitespace-nowrap">{load.truckType}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-mono text-[hsl(var(--foreground))]">
                      {load.weightKg.toLocaleString('en-IN')} kg
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={load.status} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-semibold text-[hsl(var(--foreground))] tabular-nums">
                      {formatINR(load.priceINR)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[hsl(var(--muted-foreground))] font-mono">
                      {load.postedDate}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                      <button
                        title="View details"
                        className="p-1.5 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors duration-150"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        title="More actions"
                        className="p-1.5 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors duration-150"
                      >
                        <MoreHorizontal size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-[hsl(var(--border))] flex items-center justify-between">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={`page-${p}`}
                onClick={() => setPage(p)}
                className={`w-7 h-7 text-xs rounded-lg font-medium transition-all duration-150 ${
                  p === page
                    ? 'bg-[#0f4c81] text-white'
                    : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}