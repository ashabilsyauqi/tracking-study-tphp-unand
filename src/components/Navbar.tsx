'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  LogOut,
  GraduationCap,
  HelpCircle,
  Menu,
} from 'lucide-react';
import NotificationModal from './NotificationModal';

interface Props {
  user: any;
  onUserSwitch?: (newUser: any) => void;
}

export default function Navbar({ user }: Props) {
  const router = useRouter();
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = async () => {
    try {
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (res.ok) setUnreadCount(data.unreadCount || 0);
    } catch (e) {}
  };

  useEffect(() => {
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (e) {}
  };

  const toggleMobileSidebar = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('toggle-mobile-sidebar'));
    }
  };

  return (
    <>
      <header className="bg-unand-950 text-white border-b border-unand-900 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile/Tablet Hamburger Menu + Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={toggleMobileSidebar}
              className="lg:hidden p-2 -ml-1 rounded-xl text-slate-200 hover:text-white hover:bg-unand-900 border border-unand-800/80 transition shrink-0"
              aria-label="Buka Menu Navigasi"
              title="Buka Menu Navigasi"
            >
              <Menu className="w-5 h-5 text-gold-300" />
            </button>

            <Link href="/dashboard" className="flex items-center gap-2.5 sm:gap-3 min-w-0 group">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-unand-700 to-unand-900 border border-gold-400 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-gold-300" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold tracking-tight text-white text-sm sm:text-lg truncate">
                    TPHP StudyTrack
                  </span>
                  <span className="bg-gold-500/20 text-gold-300 border border-gold-400/40 text-[9px] sm:text-[10px] font-bold px-1.5 py-0.2 rounded uppercase shrink-0">
                    UNAND
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 hidden md:block truncate">
                  Teknologi Pangan dan Hasil Pertanian &bull; Fateta Unand
                </p>
              </div>
            </Link>
          </div>

          {/* Right Header Navigation & Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Panduan Penggunaan Button */}
            <Link
              href="/panduan"
              className="p-2 sm:px-2.5 sm:py-1.5 text-slate-200 hover:text-white hover:bg-unand-900 rounded-lg transition flex items-center gap-1.5 text-xs border border-transparent hover:border-unand-700"
              title="Buku Panduan Penggunaan TPHP StudyTrack"
            >
              <HelpCircle className="w-4 h-4 text-gold-300" />
              <span className="hidden sm:inline font-semibold text-slate-200">Panduan</span>
            </Link>

            {/* Notification Bell */}
            <button
              onClick={() => setShowNotificationModal(true)}
              className="relative p-2 text-slate-200 hover:text-white hover:bg-unand-900 rounded-lg transition"
              title="Notifikasi"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User Profile Pill (Clickable -> Opens /profil & Change Password) */}
            <Link
              href="/profil"
              className="flex items-center gap-2 pl-2 pr-2 py-1 rounded-xl hover:bg-unand-900 border-l border-unand-800 transition group"
              title="Profil Saya & Ganti Kata Sandi"
            >
              <div className="w-8 h-8 rounded-full bg-unand-800 group-hover:bg-unand-700 border border-gold-400/50 flex items-center justify-center text-gold-300 font-bold text-xs uppercase shrink-0">
                {user?.name ? user.name.slice(0, 2) : 'US'}
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-semibold text-white group-hover:text-gold-300 transition block max-w-[130px] lg:max-w-[160px] truncate">
                  {user?.name || 'Pengguna'}
                </span>
                <span className="text-[10px] text-emerald-300 block uppercase tracking-wide">
                  {user?.role === 'ADMIN'
                    ? 'Operator Prodi'
                    : user?.role === 'KAPRODI'
                    ? 'Ketua / Tim Pantau'
                    : 'Profil & Sandi'}
                </span>
              </div>
            </Link>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="p-2 text-slate-300 hover:text-red-300 hover:bg-unand-900 rounded-lg transition"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Notification Modal */}
      <NotificationModal
        isOpen={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
        onNotificationRead={fetchUnread}
      />
    </>
  );
}
