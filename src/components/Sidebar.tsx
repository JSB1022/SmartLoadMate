'use client';
import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, PackagePlus, ClipboardList, User, Truck, ChevronLeft, ChevronRight, LogOut, TrendingUp, Menu,  } from 'lucide-react';
import { clearSession, getSession } from '@/lib/storage';
import AppLogo from './ui/AppLogo';

interface SidebarProps {
  role: 'customer' | 'driver';
  collapsed: boolean;
  onToggle: () => void;
}

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href: string;
  badge?: number;
}

export default function Sidebar({ role, collapsed, onToggle }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const session = getSession();

  const customerNavItems: NavItem[] = [
    {
      label: 'Dashboard',
      icon: <LayoutDashboard size={20} />,
      href: '/customer-dashboard',
    },
    {
      label: 'Post Load',
      icon: <PackagePlus size={20} />,
      href: '/post-load',
    },
    {
      label: 'My Bookings',
      icon: <ClipboardList size={20} />,
      href: '/my-bookings',
      badge: 2,
    },
    {
      label: 'Profile',
      icon: <User size={20} />,
      href: '/customer-profile',
    },
  ];

  const driverNavItems: NavItem[] = [
    {
      label: 'Dashboard',
      icon: <LayoutDashboard size={20} />,
      href: '/driver-dashboard',
    },
    {
      label: 'Available Loads',
      icon: <Truck size={20} />,
      href: '/driver-dashboard',
      badge: 5,
    },
    {
      label: 'Earnings',
      icon: <TrendingUp size={20} />,
      href: '/driver-dashboard',
    },
    {
      label: 'Profile',
      icon: <User size={20} />,
      href: '/driver-profile',
    },
  ];

  const navItems = role === 'customer' ? customerNavItems : driverNavItems;

  const handleLogout = () => {
    clearSession();
    router.push('/sign-up-login-screen');
  };

  const handleNav = (href: string) => {
    router.push(href);
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300 ${
          collapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        onClick={onToggle}
      />

      <aside
        className={`
          relative flex flex-col bg-[#0f4c81] text-white z-50
          transition-all duration-300 ease-in-out flex-shrink-0
          ${collapsed ? 'w-16' : 'w-60'}
          h-full
        `}
      >
        {/* Logo area */}
        <div className="flex items-center h-16 px-4 border-b border-white/10 flex-shrink-0">
          {!collapsed && (
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <AppLogo size={32} />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate leading-tight">SmartLoadMate</p>
                <p className="text-xs text-white/60 truncate leading-tight">
                  {role === 'customer' ? 'Customer Portal' : 'Driver Portal'}
                </p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-full flex justify-center">
              <AppLogo size={28} />
            </div>
          )}
        </div>

        {/* Toggle button */}
        <button
          onClick={onToggle}
          className="absolute -right-3 top-[4.5rem] bg-[#0f4c81] border border-white/20 rounded-full w-6 h-6 flex items-center justify-center text-white hover:bg-[#1a6ab5] transition-colors duration-150 z-10 shadow-md"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>

        {/* Nav section label */}
        {!collapsed && (
          <div className="px-4 pt-5 pb-2">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40">
              {role === 'customer' ? 'Customer' : 'Driver'} Menu
            </p>
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 px-2 py-2 space-y-1 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <button
                key={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => handleNav(item.href)}
                title={collapsed ? item.label : undefined}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
                  transition-all duration-150 text-left group relative
                  ${
                    isActive
                      ? 'bg-white/15 text-white shadow-sm'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
              >
                <span className={`flex-shrink-0 ${isActive ? 'text-[#f97316]' : ''}`}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <>
                    <span className="text-sm font-medium flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <span className="bg-[#f97316] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
                {collapsed && item.badge && (
                  <span className="absolute -top-1 -right-1 bg-[#f97316] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
                {/* Tooltip for collapsed state */}
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
                    {item.label}
                    {item.badge && (
                      <span className="ml-1 bg-[#f97316] text-white text-[9px] font-bold px-1 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* User section */}
        <div className="border-t border-white/10 p-3 flex-shrink-0">
          {!collapsed && session && (
            <div className="flex items-center gap-3 px-2 py-2 mb-2 rounded-lg bg-white/5">
              <div className="w-8 h-8 rounded-full bg-[#f97316] flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xs font-bold">
                  {session.name.charAt(0)}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{session.name}</p>
                <p className="text-xs text-white/50 truncate">{session.company}</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className={`
              w-full flex items-center gap-3 px-3 py-2.5 rounded-lg
              text-white/60 hover:bg-red-500/20 hover:text-red-300
              transition-all duration-150 group relative
              ${collapsed ? 'justify-center' : ''}
            `}
          >
            <LogOut size={18} />
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
                Logout
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}