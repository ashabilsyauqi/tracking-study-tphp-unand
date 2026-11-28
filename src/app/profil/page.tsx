'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import DemoBanner from '@/components/DemoBanner';
import {
  User,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  Layers,
  GraduationCap,
} from 'lucide-react';

export default function ProfilPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [demoCount, setDemoCount] = useState(0);

  // Toast / Alert state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);

  // Edit Profile Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [nip, setNip] = useState('');
  const [noHp, setNoHp] = useState('');
  const [bidangKeahlian, setBidangKeahlian] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/profile');
      if (!res.ok) {
        router.push('/login');
        return;
      }
      const json = await res.json();
      const userObj = json.data;
      setCurrentUser(userObj);
      setProfileData(userObj);

      setName(userObj.name || '');
      setUsername(userObj.username || '');
      setEmail(userObj.email || userObj.lecturer?.email || '');
      setNip(userObj.lecturer?.nip || '');
      setNoHp(userObj.lecturer?.noHp || '');
      setBidangKeahlian(userObj.lecturer?.bidangKeahlian || '');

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

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSuccess(null);

    if (newPassword.length < 6) {
      setPwError('Kata sandi baru minimal 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setPwLoading(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change_password',
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengganti kata sandi.');
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwSuccess(data.message || 'Kata sandi Anda berhasil diperbarui.');
      showToast('Kata sandi akun berhasil diperbarui!');
    } catch (err: any) {
      setPwError(err.message || 'Terjadi kesalahan saat mengganti kata sandi.');
    } finally {
      setPwLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setProfileLoading(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_profile',
          name: name.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim() || null,
          nip: nip.trim() || null,
          noHp: noHp.trim() || null,
          bidangKeahlian: bidangKeahlian.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal memperbarui profil.');
      }

      await fetchData();
      showToast(data.message || 'Profil berhasil diperbarui.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal memperbarui profil.');
    } finally {
      setProfileLoading(false);
    }
  };

  const bimbinganUtama = profileData?.lecturer?._count?.mahasiswaUtama || 0;
  const bimbinganPendamping = profileData?.lecturer?._count?.mahasiswaPendamping || 0;
  const totalBimbingan = bimbinganUtama + bimbinganPendamping;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar user={currentUser} />
      {demoCount > 0 && <DemoBanner demoCount={demoCount} onRefresh={fetchData} />}

      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-700 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs sm:text-sm max-w-[90vw]">
          <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-1 min-w-0">
        <Sidebar userRole={currentUser?.role || 'DOSEN'} />

        <main className="flex-1 min-w-0 p-3.5 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-5">
          {/* Page Header */}
          <div className="bg-gradient-to-r from-unand-950 via-unand-900 to-unand-800 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-unand-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-unand-800 border-2 border-gold-400 flex items-center justify-center text-gold-300 font-black text-xl uppercase shrink-0 shadow-md">
                {currentUser?.name ? currentUser.name.slice(0, 2) : 'US'}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-gold-500 text-slate-950 text-[10px] sm:text-xs font-extrabold px-2.5 py-0.5 rounded uppercase">
                    {currentUser?.role === 'ADMIN'
                      ? 'Administrator Prodi'
                      : currentUser?.role === 'KAPRODI'
                      ? 'Ketua Program Studi'
                      : 'Dosen Pembimbing'}
                  </span>
                  {currentUser?.username && (
                    <span className="bg-white/15 text-emerald-200 font-mono text-xs px-2 py-0.5 rounded border border-white/10">
                      @{currentUser.username}
                    </span>
                  )}
                </div>
                <h1 className="text-lg sm:text-2xl font-black text-white mt-1 truncate">
                  {currentUser?.name || 'Profil Pengguna'}
                </h1>
                <p className="text-xs text-slate-200 mt-0.5">
                  Kelola keamanan akun, ganti kata sandi login, dan perbarui biodata kontak Anda.
                </p>
              </div>
            </div>

            {profileData?.lecturerId && (
              <Link
                href="/bimbingan?view=pipeline"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gold-500 hover:bg-gold-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition shrink-0"
              >
                <Layers className="w-4 h-4 text-slate-950" />
                <span>Pipeline Pribadi Saya ({totalBimbingan} Mhs)</span>
              </Link>
            )}
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              Memuat halaman profil...
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Column 1: Ganti Kata Sandi (Primary Action on Profile Page) */}
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                <div className="px-5 py-4 bg-slate-900 text-white flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gold-500/20 border border-gold-400/40 flex items-center justify-center text-gold-300 shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-sm sm:text-base">
                      Ganti Kata Sandi Akun
                    </h2>
                    <p className="text-[11px] text-slate-300">
                      Perbarui kata sandi Anda secara berkala untuk keamanan akses pipeline.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="p-5 sm:p-6 space-y-4 text-xs">
                  {pwError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{pwError}</span>
                    </div>
                  )}

                  {pwSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{pwSuccess}</span>
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Kata Sandi Saat Ini *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type={showCurrentPw ? 'text' : 'password'}
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Masukkan kata sandi lama Anda"
                        className="w-full pl-9 pr-10 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-unand-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPw(!showCurrentPw)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                        tabIndex={-1}
                      >
                        {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Kata Sandi Baru * (Minimal 6 Karakter)
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type={showNewPw ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Masukkan kata sandi baru"
                        className="w-full pl-9 pr-10 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-unand-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPw(!showNewPw)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                        tabIndex={-1}
                      >
                        {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Konfirmasi Kata Sandi Baru *
                    </label>
                    <div className="relative">
                      <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type={showConfirmPw ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ketik ulang kata sandi baru"
                        className="w-full pl-9 pr-10 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-unand-800"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPw(!showConfirmPw)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                        tabIndex={-1}
                      >
                        {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {confirmPassword && (
                      <span
                        className={`text-[11px] font-semibold mt-1 block ${
                          newPassword === confirmPassword ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {newPassword === confirmPassword
                          ? '✓ Konfirmasi kata sandi cocok'
                          : '✗ Konfirmasi kata sandi belum cocok'}
                      </span>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={pwLoading}
                      className="w-full py-2.5 px-4 bg-unand-800 hover:bg-unand-900 text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-2 text-xs sm:text-sm"
                    >
                      <KeyRound className="w-4 h-4 text-gold-300" />
                      <span>{pwLoading ? 'Memperbarui Kata Sandi...' : 'Simpan Kata Sandi Baru'}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Column 2: Informasi Biodata & Identitas Akun */}
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                <div className="px-5 py-4 bg-unand-900 text-white flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-emerald-200 shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-sm sm:text-base">
                      Biodata & Informasi Akun
                    </h2>
                    <p className="text-[11px] text-emerald-200">
                      Identitas pengguna, username login, dan kontak resmi.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleUpdateProfile} className="p-5 sm:p-6 space-y-4 text-xs">
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Username Login *
                      </label>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) =>
                          setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))
                        }
                        className="w-full border border-slate-300 rounded-xl p-2.5 text-xs sm:text-sm font-mono focus:ring-2 focus:ring-unand-800"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Peran Sistem
                      </label>
                      <input
                        type="text"
                        disabled
                        value={currentUser?.role || ''}
                        className="w-full border border-slate-200 bg-slate-100 text-slate-600 rounded-xl p-2.5 text-xs sm:text-sm font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Nama Lengkap & Gelar Resmi *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-unand-800"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Email Resmi
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nama@ae.unand.ac.id"
                          className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-unand-800"
                        />
                      </div>
                    </div>

                    {profileData?.lecturerId && (
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          No. WhatsApp / HP
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                          <input
                            type="text"
                            value={noHp}
                            onChange={(e) => setNoHp(e.target.value)}
                            placeholder="08123456789"
                            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-unand-800"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {profileData?.lecturerId && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          NIP (Nomor Induk Pegawai)
                        </label>
                        <input
                          type="text"
                          value={nip}
                          onChange={(e) => setNip(e.target.value)}
                          placeholder="196001011985031001"
                          className="w-full border border-slate-300 rounded-xl p-2.5 text-xs sm:text-sm font-mono focus:ring-2 focus:ring-unand-800"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          Bidang Keahlian / Minat Riset
                        </label>
                        <input
                          type="text"
                          value={bidangKeahlian}
                          onChange={(e) => setBidangKeahlian(e.target.value)}
                          placeholder="Teknologi Pangan"
                          className="w-full border border-slate-300 rounded-xl p-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-unand-800"
                        />
                      </div>
                    </div>
                  )}

                  {profileData?.lecturerId && (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-3 gap-2 text-center">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Bimbingan Utama</span>
                        <strong className="text-sm font-black text-emerald-800">
                          {bimbinganUtama} Mhs
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Pendamping</span>
                        <strong className="text-sm font-black text-blue-800">
                          {bimbinganPendamping} Mhs
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Total Pipeline</span>
                        <strong className="text-sm font-black text-slate-900">
                          {totalBimbingan} Mhs
                        </strong>
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={profileLoading}
                      className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-2 text-xs sm:text-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>
                        {profileLoading ? 'Menyimpan Profil...' : 'Simpan Perubahan Profil'}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
