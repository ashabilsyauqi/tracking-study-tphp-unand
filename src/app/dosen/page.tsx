'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import DemoBanner from '@/components/DemoBanner';
import {
  Users,
  Search,
  Plus,
  Edit,
  CheckCircle,
  X,
  KeyRound,
  Layers,
  Copy,
  Check,
  Sparkles,
  ShieldCheck,
  UserPlus,
  LogIn,
  AlertCircle,
} from 'lucide-react';

function suggestUsername(namaGelar: string): string {
  const cleaned = namaGelar
    .replace(/Prof\.|Dr\.|Ir\.|S\.TP\.?|M\.Si\.?|M\.P\.?|M\.Sc\.?|Ph\.D\.?|M\.T\.?|S\.Si\.?|M\.Agr\.?/gi, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  let base = parts[0].toLowerCase();
  if (base.length < 3 && parts.length > 1) {
    base = (parts[0] + parts[1]).toLowerCase();
  }
  return base;
}

export default function DosenPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [lecturers, setLecturers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [demoCount, setDemoCount] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Edit / Add Lecturer Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedLecturer, setSelectedLecturer] = useState<any>(null);
  const [namaGelar, setNamaGelar] = useState('');
  const [nip, setNip] = useState('');
  const [email, setEmail] = useState('');
  const [noHp, setNoHp] = useState('');
  const [bidangKeahlian, setBidangKeahlian] = useState('');
  // Account fields when creating new lecturer
  const [createAccountOnAdd, setCreateAccountOnAdd] = useState(true);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('dosen123');
  const [newRole, setNewRole] = useState<'DOSEN' | 'KAPRODI'>('DOSEN');
  const [modalLoading, setModalLoading] = useState(false);

  // Manage Account Modal (for existing lecturers)
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accountLecturer, setAccountLecturer] = useState<any>(null);
  const [accUsername, setAccUsername] = useState('');
  const [accPassword, setAccPassword] = useState('');
  const [accRole, setAccRole] = useState<'DOSEN' | 'KAPRODI'>('DOSEN');
  const [accIsActive, setAccIsActive] = useState(true);
  const [accLoading, setAccLoading] = useState(false);
  const [savedCredentials, setSavedCredentials] = useState<{
    namaGelar: string;
    username: string;
    password: string;
    role: string;
    lecturerId: string;
  } | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const userRes = await fetch('/api/auth/me');
      if (!userRes.ok) {
        router.push('/login');
        return;
      }
      const userData = await userRes.json();
      setCurrentUser(userData.user);

      const res = await fetch('/api/dosen');
      const data = await res.json();
      setLecturers(data.data || []);

      const demoRes = await fetch('/api/demo/toggle');
      const demoData = await demoRes.json();
      setDemoCount(demoData.demoCount || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const canManage = currentUser?.role === 'ADMIN' || currentUser?.role === 'KAPRODI';

  const openEdit = (lec: any) => {
    setSelectedLecturer(lec);
    setNamaGelar(lec.namaGelar);
    setNip(lec.nip || '');
    setEmail(lec.email || '');
    setNoHp(lec.noHp || '');
    setBidangKeahlian(lec.bidangKeahlian || '');
    setShowEditModal(true);
  };

  const openAdd = () => {
    setSelectedLecturer(null);
    setNamaGelar('');
    setNip('');
    setEmail('');
    setNoHp('');
    setBidangKeahlian('');
    setCreateAccountOnAdd(true);
    setNewUsername('');
    setNewPassword('dosen123');
    setNewRole('DOSEN');
    setShowEditModal(true);
  };

  const openAccountModal = (lec: any) => {
    setAccountLecturer(lec);
    setSavedCredentials(null);
    setCopiedCreds(false);
    if (lec.account) {
      setAccUsername(lec.account.username || '');
      setAccPassword('');
      setAccRole(lec.account.role === 'KAPRODI' ? 'KAPRODI' : 'DOSEN');
      setAccIsActive(lec.account.isActive !== false);
    } else {
      setAccUsername(suggestUsername(lec.namaGelar));
      setAccPassword('dosen123');
      setAccRole('DOSEN');
      setAccIsActive(true);
    }
    setShowAccountModal(true);
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    try {
      const method = selectedLecturer ? 'PUT' : 'POST';
      const body: any = {
        namaGelar: namaGelar.trim(),
        nip: nip.trim() || null,
        email: email.trim() || null,
        noHp: noHp.trim() || null,
        bidangKeahlian: bidangKeahlian.trim() || null,
      };
      if (selectedLecturer) {
        body.id = selectedLecturer.id;
      } else {
        body.createAccount = createAccountOnAdd;
        body.username = newUsername.trim() || suggestUsername(namaGelar);
        body.password = newPassword.trim() || 'dosen123';
        body.role = newRole;
      }

      const res = await fetch('/api/dosen', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan dosen.');

      setShowEditModal(false);
      await fetchData();
      showToast(data.message || `Data dosen ${data.data.namaGelar} berhasil disimpan.`);

      // If a new account was created, show the credentials modal so Admin can copy/share
      if (!selectedLecturer && data.createdAccount) {
        setAccountLecturer(data.data);
        setSavedCredentials({
          namaGelar: data.data.namaGelar,
          username: data.createdAccount.username,
          password: data.createdAccount.plainPassword || 'dosen123',
          role: data.createdAccount.role,
          lecturerId: data.data.id,
        });
        setShowAccountModal(true);
      }
    } catch (err: any) {
      alert(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountLecturer) return;
    setAccLoading(true);
    try {
      const res = await fetch('/api/dosen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'manage_account',
          lecturerId: accountLecturer.id,
          username: accUsername.trim(),
          password: accPassword.trim() || undefined,
          role: accRole,
          isActive: accIsActive,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan akun dosen.');

      await fetchData();
      showToast(data.message || 'Akun dosen berhasil disimpan.');
      setSavedCredentials({
        namaGelar: accountLecturer.namaGelar,
        username: data.account.username,
        password: data.plainPassword || '(Tetap / Tidak Diubah)',
        role: data.account.role,
        lecturerId: accountLecturer.id,
      });
    } catch (err: any) {
      alert(err.message || 'Gagal mengelola akun dosen.');
    } finally {
      setAccLoading(false);
    }
  };

  const handleBulkGenerateAccounts = async () => {
    setBulkLoading(true);
    try {
      const res = await fetch('/api/dosen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'bulk_generate_accounts',
          defaultPassword: 'dosen123',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal membuat akun massal.');
      await fetchData();
      showToast(data.message);
    } catch (err: any) {
      alert(err.message || 'Terjadi kesalahan saat generate akun.');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleLoginAsLecturer = async (lec: any) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quickLoginUserId: lec.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Dosen ini belum memiliki akun login aktif. Silakan klik tombol "Kelola Akun" terlebih dahulu.');
        return;
      }
      router.push('/bimbingan?view=pipeline');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  const copyCredentialsToClipboard = () => {
    if (!savedCredentials) return;
    const originUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const text = [
      `Yth. Bapak/Ibu *${savedCredentials.namaGelar}*,`,
      `Berikut adalah akses akun *Pipeline Pribadi Dosen - TPHP StudyTrack FATETA UNAND*:`,
      ``,
      `- Link Login: ${originUrl}/login`,
      `- Username: *${savedCredentials.username}*`,
      `- Kata Sandi: *${savedCredentials.password}*`,
      `- Peran: ${savedCredentials.role}`,
      ``,
      `Melalui akun ini Bapak/Ibu memiliki *Pipeline Pribadi* untuk memantau tahapan skripsi mahasiswa bimbingan (Utama & Pendamping) serta melakukan Pelaporan Cepat 1 Menit.`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 3000);
  };

  const filtered = lecturers.filter((l) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      l.namaGelar.toLowerCase().includes(term) ||
      (l.nip && l.nip.includes(term)) ||
      (l.email && l.email.toLowerCase().includes(term)) ||
      (l.account?.username && l.account.username.toLowerCase().includes(term))
    );
  });

  const totalWithAccounts = lecturers.filter((l) => l.hasAccount && l.account?.isActive).length;
  const totalWithoutAccounts = lecturers.filter((l) => !l.hasAccount).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar user={currentUser} onUserSwitch={(u) => setCurrentUser(u)} />
      {demoCount > 0 && <DemoBanner demoCount={demoCount} onRefresh={fetchData} />}

      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-800 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs sm:text-sm">
          <CheckCircle className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-1">
        <Sidebar userRole={currentUser?.role || 'DOSEN'} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Data Dosen, Manajemen Akun & Pipeline Pribadi
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Kelola direktori dosen pembimbing TPHP Fateta Unand, buat akun login dosen, dan pantau pipeline pribadi setiap dosen.
              </p>
            </div>

            {canManage && (
              <div className="flex flex-wrap items-center gap-2">
                {totalWithoutAccounts > 0 && (
                  <button
                    onClick={handleBulkGenerateAccounts}
                    disabled={bulkLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold shadow-xs transition"
                    title="Buat akun login otomatis untuk seluruh dosen yang belum memiliki akun"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {bulkLoading
                        ? 'Membuat Akun...'
                        : `Generate ${totalWithoutAccounts} Akun Dosen Belum Aktif`}
                    </span>
                  </button>
                )}

                <button
                  onClick={openAdd}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-unand-800 hover:bg-unand-900 text-white rounded-xl text-xs font-semibold shadow-xs transition"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>+ Tambah Dosen & Buat Akun</span>
                </button>
              </div>
            )}
          </div>

          {/* Account & Pipeline Summary Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Total Dosen Pembimbing
                </span>
                <p className="text-2xl font-black text-slate-900 mt-0.5">{lecturers.length} Dosen</p>
                <span className="text-[11px] text-slate-500">Terdaftar di Departemen TPHP</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-unand-50 text-unand-800 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white border border-emerald-200 rounded-2xl p-4 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Akun Login & Pipeline Aktif
                </span>
                <p className="text-2xl font-black text-emerald-800 mt-0.5">
                  {totalWithAccounts} / {lecturers.length} Akun
                </p>
                <span className="text-[11px] text-slate-500">
                  Sandi default: <code className="font-mono font-bold text-slate-700">dosen123</code>
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white border border-blue-200 rounded-2xl p-4 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  Pipeline Pribadi Dosen
                </span>
                <p className="text-sm font-bold text-slate-800 mt-1">
                  6 Tahapan Tugas Akhir Terisolasi
                </p>
                <span className="text-[11px] text-slate-500">
                  Klik tombol <strong>Pipeline</strong> pada tabel untuk membuka pipeline dosen
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center justify-between gap-3 text-xs">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari dosen berdasarkan nama lengkap, gelar, username akun (@...), atau NIP..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border rounded-xl focus:ring-2 focus:ring-unand-800"
              />
            </div>
            <span className="text-slate-400">
              Total: <strong>{filtered.length} Dosen</strong>
            </span>
          </div>

          {/* Mobile & Tablet Card View (< 768px) */}
          <div className="md:hidden space-y-3">
            {filtered.map((lec, idx) => (
              <div
                key={lec.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono text-slate-400">Dosen #{idx + 1}</span>
                    <h3 className="font-bold text-slate-900 text-sm leading-snug">
                      {lec.namaGelar}
                    </h3>
                    {lec.bidangKeahlian && (
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        {lec.bidangKeahlian}
                      </span>
                    )}
                  </div>

                  {lec.account ? (
                    <div className="text-right shrink-0">
                      <span className="font-mono font-bold text-unand-900 bg-unand-50 border border-unand-200 px-2 py-0.5 rounded text-xs inline-block">
                        @{lec.account.username}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded block mt-1 ${
                          lec.account.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {lec.account.isActive ? 'Akun Aktif' : 'Nonaktif'} ({lec.account.role})
                      </span>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold text-[10px] shrink-0">
                      <AlertCircle className="w-3 h-3" />
                      Belum Ada Akun
                    </span>
                  )}
                </div>

                {/* NIP & Contact */}
                <div className="text-[11px] text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100 space-y-0.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">NIP:</span>
                    <span className="font-mono text-slate-800">{lec.nip || '-'}</span>
                  </div>
                  {lec.email && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Email:</span>
                      <span className="text-slate-700 truncate max-w-[200px]">{lec.email}</span>
                    </div>
                  )}
                  {lec.noHp && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">No. HP:</span>
                      <span className="font-mono text-slate-700">{lec.noHp}</span>
                    </div>
                  )}
                </div>

                {/* Load Counters */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <Link
                    href={`/bimbingan?dosenId=${lec.id}&view=pipeline`}
                    className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900"
                  >
                    <span className="text-[10px] text-emerald-700 block">Utama</span>
                    <strong className="text-sm font-black">{lec.totalBimbinganUtama || 0} Mhs</strong>
                  </Link>
                  <Link
                    href={`/bimbingan?dosenId=${lec.id}&view=pipeline`}
                    className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-900"
                  >
                    <span className="text-[10px] text-blue-700 block">Pendamping</span>
                    <strong className="text-sm font-black">{lec.totalBimbinganPendamping || 0} Mhs</strong>
                  </Link>
                  <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-900">
                    <span className="text-[10px] text-slate-500 block">Total Beban</span>
                    <strong className="text-sm font-black">{lec.totalBeban || 0} Mhs</strong>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/bimbingan?dosenId=${lec.id}&view=pipeline`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition text-xs"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Pipeline</span>
                  </Link>

                  {canManage && (
                    <>
                      <button
                        onClick={() => openAccountModal(lec)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition text-xs ${
                          lec.hasAccount
                            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-amber-600 hover:bg-amber-700 text-white'
                        }`}
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>{lec.hasAccount ? 'Kelola Akun' : '+ Buat Akun'}</span>
                      </button>

                      {lec.hasAccount && (
                        <button
                          onClick={() => handleLoginAsLecturer(lec)}
                          className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
                          title={`Masuk Sebagai ${lec.namaGelar}`}
                        >
                          <LogIn className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        onClick={() => openEdit(lec)}
                        className="p-2 bg-unand-800 hover:bg-unand-900 text-white rounded-xl transition"
                        title="Edit Biodata Dosen"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Lecturers Table (>= 768px) */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3 w-10 text-center">No</th>
                    <th className="py-3 px-4">Nama Dosen & Gelar Resmi</th>
                    <th className="py-3 px-3">Akun Login Dosen</th>
                    <th className="py-3 px-3">NIP & Kontak</th>
                    <th className="py-3 px-3 text-center">Utama</th>
                    <th className="py-3 px-3 text-center">Pendamping</th>
                    <th className="py-3 px-3 text-center">Total</th>
                    <th className="py-3 px-4 text-center">Pipeline Pribadi & Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filtered.map((lec, idx) => (
                    <tr key={lec.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-3 text-center font-mono text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-900 block text-sm">
                          {lec.namaGelar}
                        </span>
                        {lec.bidangKeahlian && (
                          <span className="text-[11px] text-slate-500 block">
                            {lec.bidangKeahlian}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {lec.account ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-unand-900 bg-unand-50 border border-unand-200 px-2 py-0.5 rounded text-xs">
                                @{lec.account.username}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  lec.account.isActive
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {lec.account.isActive ? 'Aktif' : 'Nonaktif'}
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 block">
                              Peran: <strong>{lec.account.role}</strong>
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold text-[11px]">
                            <AlertCircle className="w-3 h-3" />
                            Belum Ada Akun
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        <div className="font-mono text-[11px] text-slate-700">{lec.nip || '-'}</div>
                        <div className="text-[11px] text-slate-500">{lec.email || ''}</div>
                        <div className="text-[10px] text-slate-400">{lec.noHp || ''}</div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Link
                          href={`/bimbingan?dosenId=${lec.id}&view=pipeline`}
                          className="inline-block px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 text-xs hover:underline"
                        >
                          {lec.totalBimbinganUtama || 0} Mhs
                        </Link>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <Link
                          href={`/bimbingan?dosenId=${lec.id}&view=pipeline`}
                          className="inline-block px-2.5 py-0.5 rounded-full font-bold bg-blue-100 text-blue-800 text-xs hover:underline"
                        >
                          {lec.totalBimbinganPendamping || 0} Mhs
                        </Link>
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-900 text-sm">
                        {lec.totalBeban || 0}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          {/* Open Personal Pipeline */}
                          <Link
                            href={`/bimbingan?dosenId=${lec.id}&view=pipeline`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition shadow-2xs text-[11px]"
                            title={`Buka Pipeline Pribadi ${lec.namaGelar}`}
                          >
                            <Layers className="w-3.5 h-3.5" />
                            <span>Pipeline</span>
                          </Link>

                          {canManage && (
                            <>
                              {/* Manage / Create Login Account */}
                              <button
                                onClick={() => openAccountModal(lec)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold transition shadow-2xs text-[11px] ${
                                  lec.hasAccount
                                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-amber-600 hover:bg-amber-700 text-white'
                                }`}
                                title={
                                  lec.hasAccount
                                    ? `Kelola Akun Login (@${lec.account?.username})`
                                    : `Buat Akun Login untuk ${lec.namaGelar}`
                                }
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                                <span>{lec.hasAccount ? 'Akun' : '+ Buat Akun'}</span>
                              </button>

                              {/* 1-Click Enter Lecturer Pipeline as Lecturer */}
                              {lec.hasAccount && (
                                <button
                                  onClick={() => handleLoginAsLecturer(lec)}
                                  className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                                  title={`Masuk Sebagai ${lec.namaGelar} & Lihat Pipeline Pribadinya`}
                                >
                                  <LogIn className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Edit Lecturer Profile */}
                              <button
                                onClick={() => openEdit(lec)}
                                className="p-1.5 bg-unand-800 hover:bg-unand-900 text-white rounded-lg transition"
                                title="Edit Biodata Dosen"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modal 1: Add New Lecturer (+ Auto Account Creation) / Edit Lecturer Profile */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="px-6 py-4 bg-unand-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                {selectedLecturer ? 'Edit Biodata Dosen' : 'Tambah Dosen Baru & Buat Akun Pipeline'}
              </h3>
              <button onClick={() => setShowEditModal(false)} className="text-white/70 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="p-6 space-y-4 text-xs overflow-y-auto">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nama Lengkap & Gelar Resmi *
                </label>
                <input
                  type="text"
                  required
                  value={namaGelar}
                  onChange={(e) => {
                    setNamaGelar(e.target.value);
                    if (!selectedLecturer) {
                      setNewUsername(suggestUsername(e.target.value));
                    }
                  }}
                  placeholder="Contoh: Dr. Budi Santoso, S.TP., M.Si."
                  className="w-full border rounded-lg p-2 text-xs focus:ring-2 focus:ring-unand-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">NIP (Nomor Induk Pegawai)</label>
                <input
                  type="text"
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  placeholder="198001012005011001"
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Resmi</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@ae.unand.ac.id"
                    className="w-full border rounded-lg p-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">No. WhatsApp / HP</label>
                  <input
                    type="text"
                    value={noHp}
                    onChange={(e) => setNoHp(e.target.value)}
                    placeholder="08123456789"
                    className="w-full border rounded-lg p-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Bidang Keahlian / Minat Riset</label>
                <input
                  type="text"
                  value={bidangKeahlian}
                  onChange={(e) => setBidangKeahlian(e.target.value)}
                  placeholder="Teknologi Pengolahan Pangan / Kimia Pangan"
                  className="w-full border rounded-lg p-2 text-xs"
                />
              </div>

              {/* Account Creation Section for New Lecturer */}
              {!selectedLecturer && (
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-emerald-700" />
                      <span className="font-bold text-emerald-950 text-xs">
                        Akun Login & Pipeline Pribadi Dosen
                      </span>
                    </div>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={createAccountOnAdd}
                        onChange={(e) => setCreateAccountOnAdd(e.target.checked)}
                        className="rounded text-unand-800"
                      />
                      <span className="text-[11px] font-semibold text-emerald-900">Buat Akun Otomatis</span>
                    </label>
                  </div>

                  {createAccountOnAdd && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Username Login *</label>
                        <input
                          type="text"
                          required={createAccountOnAdd}
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                          placeholder="contoh: budi"
                          className="w-full border bg-white rounded-lg p-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Kata Sandi Awal *</label>
                        <input
                          type="text"
                          required={createAccountOnAdd}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="dosen123"
                          className="w-full border bg-white rounded-lg p-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Hak Akses</label>
                        <select
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value as 'DOSEN' | 'KAPRODI')}
                          className="w-full border bg-white rounded-lg p-2 text-xs"
                        >
                          <option value="DOSEN">DOSEN (Pipeline Pribadi)</option>
                          <option value="KAPRODI">KAPRODI (Akses Prodi + Pipeline)</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border rounded-xl hover:bg-slate-50 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2 bg-unand-800 hover:bg-unand-900 text-white rounded-xl font-semibold shadow-xs transition"
                >
                  {modalLoading
                    ? 'Menyimpan...'
                    : selectedLecturer
                    ? 'Simpan Perubahan'
                    : 'Simpan Dosen & Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Create / Manage Lecturer Login Account & Credentials */}
      {showAccountModal && accountLecturer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-gradient-to-r from-unand-950 to-unand-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-gold-400" />
                <div>
                  <h3 className="font-bold text-sm sm:text-base">
                    Akun Login & Pipeline Pribadi Dosen
                  </h3>
                  <p className="text-[11px] text-emerald-200">{accountLecturer.namaGelar}</p>
                </div>
              </div>
              <button onClick={() => setShowAccountModal(false)} className="text-white/70 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {savedCredentials ? (
              <div className="p-6 space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Akun Dosen Siap Digunakan!</span>
                  </div>
                  <p className="text-slate-600 text-xs">
                    Dosen <strong>{savedCredentials.namaGelar}</strong> kini dapat login ke dashboard dan mengelola{' '}
                    <strong>Pipeline Pribadi</strong> mahasiswa bimbingannya.
                  </p>
                  <div className="mt-3 p-3 bg-white rounded-lg border border-emerald-200 font-mono text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Username:</span>
                      <span className="font-bold text-slate-900">{savedCredentials.username}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Kata Sandi:</span>
                      <span className="font-bold text-emerald-700">{savedCredentials.password}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Peran:</span>
                      <span className="font-bold text-blue-700">{savedCredentials.role}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={copyCredentialsToClipboard}
                    className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-xs"
                  >
                    {copiedCreds ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Info Login Tersalin ke Clipboard!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Salin Info Login (Format WhatsApp)</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <Link
                      href={`/bimbingan?dosenId=${savedCredentials.lecturerId}&view=pipeline`}
                      className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-center transition flex items-center justify-center gap-1.5"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Lihat Pipeline Dosen</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShowAccountModal(false)}
                      className="py-2 px-4 border rounded-xl hover:bg-slate-50 font-semibold text-slate-700"
                    >
                      Selesai
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAccountSubmit} className="p-6 space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Username Login Dosen *
                  </label>
                  <input
                    type="text"
                    required
                    value={accUsername}
                    onChange={(e) => setAccUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                    placeholder="contoh: aisman"
                    className="w-full border rounded-lg p-2.5 text-xs font-mono focus:ring-2 focus:ring-unand-800"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Dosen dapat login menggunakan Username ini, NIP ({accountLecturer.nip || '-'}), atau Email.
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700">
                      {accountLecturer.hasAccount ? 'Reset Kata Sandi (Opsional)' : 'Kata Sandi Awal *'}
                    </label>
                    <button
                      type="button"
                      onClick={() => setAccPassword('dosen123')}
                      className="text-[10px] text-unand-800 hover:underline font-semibold"
                    >
                      Isi Default (dosen123)
                    </button>
                  </div>
                  <input
                    type="text"
                    required={!accountLecturer.hasAccount}
                    value={accPassword}
                    onChange={(e) => setAccPassword(e.target.value)}
                    placeholder={
                      accountLecturer.hasAccount
                        ? 'Kosongkan jika tidak ingin mengubah kata sandi'
                        : 'Masukkan kata sandi (contoh: dosen123)'
                    }
                    className="w-full border rounded-lg p-2.5 text-xs font-mono focus:ring-2 focus:ring-unand-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Peran Akun</label>
                    <select
                      value={accRole}
                      onChange={(e) => setAccRole(e.target.value as 'DOSEN' | 'KAPRODI')}
                      className="w-full border rounded-lg p-2 text-xs"
                    >
                      <option value="DOSEN">DOSEN (Pipeline Pribadi)</option>
                      <option value="KAPRODI">KAPRODI (Kaprodi + Pipeline)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Status Akun</label>
                    <select
                      value={accIsActive ? 'active' : 'inactive'}
                      onChange={(e) => setAccIsActive(e.target.value === 'active')}
                      className="w-full border rounded-lg p-2 text-xs"
                    >
                      <option value="active">Aktif (Bisa Login)</option>
                      <option value="inactive">Nonaktif (Dibekukan)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setShowAccountModal(false)}
                    className="px-4 py-2 border rounded-xl hover:bg-slate-50 font-medium"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={accLoading}
                    className="px-5 py-2 bg-unand-800 hover:bg-unand-900 text-white rounded-xl font-semibold shadow-xs transition"
                  >
                    {accLoading
                      ? 'Menyimpan...'
                      : accountLecturer.hasAccount
                      ? 'Simpan Perubahan Akun'
                      : 'Buat Akun Login'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
