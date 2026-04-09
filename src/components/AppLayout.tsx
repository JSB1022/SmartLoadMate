'use client';
import React, { useState } from 'react';
import Sidebar from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  role: 'customer' | 'driver';
}

export default function AppLayout({ children, role }: AppLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[hsl(var(--background))]">
      <Sidebar
        role={role}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div
        className="flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out"
      >
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="max-w-screen-2xl mx-auto px-4 lg:px-8 xl:px-10 2xl:px-16 py-6">
            {children}
          </div>
        </main>
        <footer className="border-t border-[hsl(var(--border))] bg-white px-6 py-3 flex items-center justify-between text-xs text-[hsl(var(--muted-foreground))]">
          <span>© 2026 SmartLoadMate India Pvt. Ltd.</span>
          <span className="flex items-center gap-1">
            Made for India 🇮🇳
          </span>
          <span>v2.4.1</span>
        </footer>
      </div>
    </div>
  );
}