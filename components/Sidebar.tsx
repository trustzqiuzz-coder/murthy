'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useState } from 'react';

const navIcons: Record<string, string> = {
  '/dashboard': '📊',
  '/courses': '📚',
  '/chat': '💬',
  '/results': '📈',
};

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, userProfile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const navItems = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/courses', label: 'Courses' },
    { href: '/chat', label: 'Chat' },
    { href: '/results', label: 'Results' },
  ];

  const isActive = (href: string) => pathname === href;

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="px-6 py-8 border-b border-neutral-200">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-primary to-accent flex items-center justify-center text-white font-bold text-lg">
            📚
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-text-primary">Academic</span>
            <span className="text-xs text-text-secondary">Advisor AI</span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6">
        <div className="space-y-2">
          {navItems.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`nav-link ${isActive(href) ? 'active' : ''}`}
            >
              <span className="text-xl">{navIcons[href]}</span>
              <span className="text-sm font-medium">{label}</span>
              {isActive(href) && (
                <div className="ml-auto w-1 h-6 rounded-full bg-white" />
              )}
            </Link>
          ))}
        </div>
      </nav>

      {/* User Profile & Logout */}
      <div className="px-4 py-6 border-t border-neutral-200">
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-neutral-50 mb-4">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center text-white font-bold text-sm">
            {userProfile?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-text-primary truncate">
              {userProfile?.name || 'User'}
            </p>
            <p className="text-xs text-text-secondary truncate">
              {userProfile?.level || '---'} Level
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-status-weak hover:bg-red-50 transition-colors font-medium text-sm"
        >
          🚪
          <span>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 w-64 h-screen bg-card-bg border-r border-neutral-200 flex-col z-40 shadow-soft">
        <SidebarContent />
      </aside>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-primary text-white hover:opacity-90 transition-opacity"
      >
        {isOpen ? '✕' : '☰'}
      </button>

      {/* Mobile Sidebar */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black bg-opacity-50" onClick={() => setIsOpen(false)}>
          <aside className="fixed left-0 top-0 w-64 h-screen bg-card-bg flex flex-col animate-fadeIn">
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
}
