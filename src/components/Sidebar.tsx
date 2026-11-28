'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Send,
  ListTodo,
  FileSpreadsheet,
  GraduationCap,
  Settings,
  ChevronRight,
  BookOpen,
  X,
  Menu,
  KeyRound,
} from 'lucide-react';

interface Props {
  userRole: 'ADMIN' | 'KAPRODI' | 'DOSEN' | string;
}

export default function Sidebar({ userRole }: Props) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setMobileOpen((prev) => !prev);
    window.addEventListener('toggle-mobile-sidebar', handleToggle);
    return () => window.removeEventListener('toggle-mobile-sidebar', handleToggle);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const menuItems = [
    {
      title: '1. Dashboard',
      shortTitle: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      roles: ['ADMIN', 'KAPRODI', 'DOSEN'],
    },
    {
      title: '2. Mahasiswa',
      shortTitle: 'Mahasiswa',
      href: '/mahasiswa',
      icon: Users,
      roles: ['ADMIN', 'KAPRODI'],
    },
    {
      title: '3. Pipeline & Bimbingan Saya',
      shortTitle: 'Pipeline',
      href: '/bimbingan',
      icon: UserCheck,
      roles: ['DOSEN', 'ADMIN', 'KAPRODI'],
      highlight: userRole === 'DOSEN',
    },
    {
      title: '4. Pelaporan Kemajuan',
      shortTitle: 'Lapor',
      href: '/pelaporan',
      icon: Send,
      roles: ['DOSEN', 'ADMIN', 'KAPRODI'],
    },
    {
      title: '5. Tindak Lanjut',
      shortTitle: 'Tindak Lanjut',
      href: '/tindak-lanjut',
      icon: ListTodo,
      roles: ['ADMIN', 'KAPRODI', 'DOSEN'],
    },
    {
      title: '6. Laporan & Ekspor',
      shortTitle: 'Laporan',
      href: '/laporan',
      icon: FileSpreadsheet,
      roles: ['ADMIN', 'KAPRODI', 'DOSEN'],
    },
    {
      title: '7. Data & Akun Dosen',
      shortTitle: 'Akun Dosen',
      href: '/dosen',
      icon: GraduationCap,
      roles: ['ADMIN', 'KAPRODI'],
    },
    {
      title: '8. Pengaturan',
      shortTitle: 'Pengaturan',
      href: '/pengaturan',
      icon: Settings,
      roles: ['ADMIN', 'KAPRODI'],
    },
    {
      title: '9. Panduan Penggunaan',
      shortTitle: 'Panduan',
      href: '/panduan',
      icon: BookOpen,
      roles: ['ADMIN', 'KAPRODI', 'DOSEN'],
    },
    {
      title: '10. Profil & Ganti Sandi',
      shortTitle: 'Profil',
      href: '/profil',
      icon: KeyRound,
      roles: ['ADMIN', 'KAPRODI', 'DOSEN'],
    },
  ];

  const visibleItems = menuItems.filter((item) =>
    item.roles.includes(userRole)
  );

  const bottomNavItems =
    userRole === 'DOSEN'
      ? [
          { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
          { label: 'Pipeline', href: '/bimbingan', icon: UserCheck },
          { label: 'Lapor', href: '/pelaporan', icon: Send },
          { label: 'Tindak Lanjut', href: '/tindak-lanjut', icon: ListTodo },
        ]
      : [
          { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
          { label: 'Pipeline', href: '/bimbingan', icon: UserCheck },
          { label: 'Mahasiswa', href: '/mahasiswa', icon: Users },
          { label: 'Dosen', href: '/dosen', icon: GraduationCap },
        ];

  const renderSidebarContent = (isMobileDrawer = false) => (
    <>
      {/* Mobile Drawer Top Header */}
      {isMobileDrawer && (
        <div className="px-4 py-3.5 bg-unand-950 text-white flex items-center justify-between border-b border-unand-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-unand-800 border border-gold-400 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-gold-300" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-white block leading-tight">
                Menu Navigasi
              </span>
              <span className="text-[10px] text-emerald-300 block">
                TPHP StudyTrack UNAND
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Role Context Pill */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/70">
        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
          Akses Menu Berdasarkan Peran:
        </span>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-800">
            {userRole === 'ADMIN'
              ? 'Administrator / Operator'
              : userRole === 'KAPRODI'
              ? 'Ketua / Tim Pemantau'
              : 'Dosen Pembimbing'}
          </span>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
              userRole === 'ADMIN'
                ? 'bg-emerald-100 text-emerald-800'
                : userRole === 'KAPRODI'
                ? 'bg-blue-100 text-blue-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {userRole}
          </span>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const isActive =
            pathname === item.href || pathname?.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-unand-900 text-white shadow-xs font-semibold'
                  : item.highlight
                  ? 'bg-amber-50 text-amber-900 hover:bg-amber-100 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive
                      ? 'text-gold-300'
                      : item.highlight
                      ? 'text-amber-700'
                      : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                />
                <span>{item.title}</span>
              </div>
              {isActive && (
                <ChevronRight className="w-3.5 h-3.5 text-gold-300 shrink-0" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Program Studi Info Footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50 text-[11px] text-slate-500">
        <p className="font-semibold text-slate-700">Prodi TPHP FATETA</p>
        <p className="text-[10px] text-slate-400 mt-0.5">Universitas Andalas, Padang</p>
        <p className="text-[10px] text-emerald-700 mt-1 font-mono">v1.0 &bull; Database SQL Aktif</p>
      </div>
    </>
  );

  return (
    <>
      {/* 1. Desktop Persistent Sidebar (>= 1024px) */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] flex-col shrink-0">
        {renderSidebarContent(false)}
      </aside>

      {/* 2. Mobile & Tablet Slide-Over Navigation Drawer (< 1024px) */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 max-w-[84vw] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* 3. Mobile Fixed Bottom Navigation Bar (< 768px) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] px-1.5 py-1 flex items-center justify-around no-print">
        {bottomNavItems.map((tab) => {
          const isActive =
            pathname === tab.href || pathname?.startsWith(`${tab.href}/`);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-xl min-w-[60px] transition ${
                isActive
                  ? 'text-unand-900 font-bold bg-unand-50'
                  : 'text-slate-500 hover:text-slate-900 font-medium'
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${
                  isActive ? 'text-unand-800' : 'text-slate-400'
                }`}
              />
              <span className="text-[10px] leading-tight truncate">{tab.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-xl min-w-[60px] transition ${
            mobileOpen
              ? 'text-unand-900 font-bold bg-unand-50'
              : 'text-slate-500 hover:text-slate-900 font-medium'
          }`}
        >
          <Menu className="w-4 h-4 mb-0.5 text-slate-500" />
          <span className="text-[10px] leading-tight">Menu</span>
        </button>
      </nav>
    </>
  );
}
