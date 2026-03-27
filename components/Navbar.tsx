'use client';

import { useAuth } from '@/lib/auth-context';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

interface NavbarProps {
  title?: string;
}

export function Navbar({ title }: NavbarProps) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user && !pathname.includes('/login') && !pathname.includes('/signup')) {
      window.location.href = '/login';
    }
  }, [user, loading, pathname]);

  if (!user || loading) return null;

  return (
    <header className="md:ml-64 sticky top-0 z-30 bg-card-bg border-b border-neutral-200 shadow-soft">
      <div className="px-6 py-4 flex justify-between items-center">
        {/* Page Title */}
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-text-primary">{title}</h1>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          {/* Notification Icon */}
          <button className="p-2.5 hover:bg-neutral-100 rounded-lg transition-colors group relative">
            <span className="text-xl">🔔</span>
            <span className="absolute top-1 right-1 w-2 h-2 bg-status-weak rounded-full"></span>
          </button>
        </div>
      </div>
    </header>
  );
}
