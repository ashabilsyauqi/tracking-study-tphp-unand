'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import DemoBanner from '@/components/DemoBanner';
import StatusBadge from '@/components/StatusBadge';
import QuickReportModal from '@/components/QuickReportModal';
import NoChangeModal from '@/components/NoChangeModal';
import EditBimbinganModal from '@/components/EditBimbinganModal';
import AddStudentModal from '@/components/AddStudentModal';
import {
  UserCheck,
  UserPlus,
  Send,
  Clock,
  Eye,
  Search,
  Edit3,
  LayoutGrid,
  Table as TableIcon,
  Phone,
  Mail,
  Layers,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Users,
  GraduationCap,
} from 'lucide-react';

const PIPELINE_STAGES = [
  {
    key: 'penetapan_judul',
    step: 1,
    title: '1. Penetapan Judul',
    shortTitle: 'Penetapan Judul',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    headerClass: 'bg-slate-800 text-white',
    borderClass: 'border-slate-200',
  },
  {
    key: 'seminar_proposal',
    step: 2,
    title: '2. Seminar Proposal',
    shortTitle: 'Seminar Proposal',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
    headerClass: 'bg-blue-800 text-white',
    borderClass: 'border-blue-200',
  },
  {
    key: 'penelitian',
    step: 3,
    title: '3. Penelitian',
    shortTitle: 'Penelitian',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    headerClass: 'bg-indigo-800 text-white',
    borderClass: 'border-indigo-200',
  },
  {
    key: 'penulisan_skripsi',
    step: 4,
    title: '4. Penulisan Skripsi',
    shortTitle: 'Penulisan Skripsi',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    headerClass: 'bg-amber-700 text-white',
    borderClass: 'border-amber-200',
  },
  {
    key: 'seminar_hasil',
    step: 5,
    title: '5. Seminar Hasil',
    shortTitle: 'Seminar Hasil',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-300',
    headerClass: 'bg-purple-800 text-white',
    borderClass: 'border-purple-200',
  },
  {
    key: 'ujian_sarjana',
    step: 6,
    title: '6. Ujian Sarjana',
    shortTitle: 'Ujian Sarjana',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    headerClass: 'bg-emerald-800 text-white',
    borderClass: 'border-emerald-200',
  },
];

export default function BimbinganPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<any[]>([]);
  const [lecturers, setLecturers] = useState<any[]>([]);
  const [activeLecturerId, setActiveLecturerId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'utama' | 'pendamping'>('all');
  const [selectedStageFilter, setSelectedStageFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'pipeline' | 'grid' | 'table'>('pipeline');
  const [movingStudentId, setMovingStudentId] = useState<string | null>(null);

  const [selectedStudentForReport, setSelectedStudentForReport] = useState<any>(null);
  const [selectedStudentForNoChange, setSelectedStudentForNoChange] = useState<any>(null);
  const [selectedStudentForEditColumn, setSelectedStudentForEditColumn] = useState<any>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [demoCount, setDemoCount] = useState(0);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const fetchStudentsForLecturer = async (lecId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/students?bimbinganOnly=true&dosenId=${lecId || ''}&limit=100`);
      const data = await res.json();
      setStudents(data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const queryDosenId = params?.get('dosenId') || '';
      const queryView = params?.get('view');
      if (queryView === 'pipeline' || queryView === 'grid' || queryView === 'table') {
        setViewMode(queryView);
      }

      const userRes = await fetch('/api/auth/me');
      if (!userRes.ok) {
        router.push('/login');
        return;
      }
      const userData = await userRes.json();
      const user = userData.user;
      setCurrentUser(user);

      const lecRes = await fetch('/api/dosen');
      const lecData = await lecRes.json();
      const allLecturers = lecData.data || [];
      setLecturers(allLecturers);

      let targetLecId = user.lecturerId || '';
      if ((user.role === 'ADMIN' || user.role === 'KAPRODI') && queryDosenId) {
        targetLecId = queryDosenId;
      } else if (user.role === 'ADMIN' && !targetLecId && allLecturers.length > 0) {
        targetLecId = allLecturers[0].id;
      }
      setActiveLecturerId(targetLecId);

      const res = await fetch(`/api/students?bimbinganOnly=true&dosenId=${targetLecId}&limit=100`);
      const data = await res.json();
      setStudents(data.data || []);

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

  const handleLecturerSelectChange = (newLecId: string) => {
    setActiveLecturerId(newLecId);
    fetchStudentsForLecturer(newLecId);
  };

  const showNotification = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
    }, 4000);
  };

  const handleMoveStage = async (student: any, targetStageKey: string) => {
    const stageObj = PIPELINE_STAGES.find((s) => s.key === targetStageKey);
    if (!stageObj) return;
    setMovingStudentId(student.id);
    try {
      const res = await fetch(`/api/students/${student.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tahapUtama: targetStageKey,
          alasanPerubahan: `Pemindahan tahapan di Pipeline Pribadi Dosen ke ${stageObj.shortTitle}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memindahkan tahapan.');

      await fetchStudentsForLecturer(activeLecturerId);
      showNotification(`${student.nama} dipindahkan ke tahap "${stageObj.shortTitle}"!`);
    } catch (err: any) {
      alert(err.message || 'Gagal memperbarui tahapan pipeline.');
    } finally {
      setMovingStudentId(null);
    }
  };

  const activeLecturerObj = lecturers.find((l) => l.id === activeLecturerId);

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      !search ||
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.nim.includes(search) ||
      (s.judulSkripsi && s.judulSkripsi.toLowerCase().includes(search.toLowerCase())) ||
      (s.bidangPenelitian && s.bidangPenelitian.toLowerCase().includes(search.toLowerCase()));

    const isUtama = s.pembimbingUtamaId === activeLecturerId;
    const isPendamping = s.pembimbingPendampingId === activeLecturerId;

    if (filterRole === 'utama' && !isUtama) return false;
    if (filterRole === 'pendamping' && !isPendamping) return false;

    return matchesSearch;
  });

  const displayStudents =
    selectedStageFilter === 'all'
      ? filteredStudents
      : filteredStudents.filter((s) => s.tahapUtama === selectedStageFilter);

  const visiblePipelineStages =
    selectedStageFilter === 'all'
      ? PIPELINE_STAGES
      : PIPELINE_STAGES.filter((st) => st.key === selectedStageFilter);

  const countUtama = students.filter((s) => s.pembimbingUtamaId === activeLecturerId).length;
  const countPendamping = students.filter((s) => s.pembimbingPendampingId === activeLecturerId).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar
        user={currentUser}
        onUserSwitch={() => {
          window.location.reload();
        }}
      />
      {demoCount > 0 && <DemoBanner demoCount={demoCount} onRefresh={fetchData} />}

      {/* Floating Success Toast */}
      {successToast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-700 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs sm:text-sm animate-in fade-in slide-in-from-top-3 max-w-[90vw]">
          <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      <div className="flex flex-1 min-w-0">
        <Sidebar userRole={currentUser?.role || 'DOSEN'} />

        <main className="flex-1 min-w-0 p-3.5 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-4 sm:space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-unand-950 via-unand-900 to-unand-800 text-white rounded-2xl p-4 sm:p-6 shadow-md border border-unand-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="bg-gold-500 text-slate-950 text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded tracking-wide uppercase">
                  Pipeline Pribadi Dosen
                </span>
                {activeLecturerObj?.account?.username && (
                  <span className="bg-white/15 text-emerald-200 font-mono text-[11px] px-2 py-0.5 rounded border border-white/10">
                    @{activeLecturerObj.account.username}
                  </span>
                )}
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-white mt-1.5 leading-snug break-words">
                {activeLecturerObj
                  ? `Pipeline: ${activeLecturerObj.namaGelar}`
                  : 'Pipeline & Mahasiswa Bimbingan Saya'}
              </h1>
              <p className="text-xs text-slate-200 mt-1 max-w-2xl leading-relaxed">
                Pantau progres setiap mahasiswa bimbingan pada <strong>6 Tahapan Tugas Akhir</strong>, geser tahapan mahasiswa secara langsung, isi kolom bimbingan, dan lakukan <strong>Pelaporan Cepat (1 Menit)</strong>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
              {(currentUser?.role === 'ADMIN' || currentUser?.role === 'KAPRODI') && (
                <Link
                  href="/dosen"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-xs border border-white/15 transition"
                >
                  <Users className="w-4 h-4 text-gold-300" />
                  <span>Kelola Akun Dosen</span>
                </Link>
              )}

              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gold-500 hover:bg-gold-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
              >
                <UserPlus className="w-4 h-4 text-slate-950 shrink-0" />
                <span>+ Tambah Mahasiswa ke Pipeline</span>
              </button>
            </div>
          </div>

          {/* Admin / Kaprodi Pipeline Switcher Bar */}
          {(currentUser?.role === 'ADMIN' || currentUser?.role === 'KAPRODI') && lecturers.length > 0 && (
            <div className="bg-white border border-unand-200 rounded-2xl p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-unand-100 text-unand-800 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-900 block">
                    Pilih Pipeline Pribadi Dosen
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    Setiap dosen yang login hanya melihat pipeline pribadinya masing-masing.
                  </span>
                </div>
              </div>

              <select
                value={activeLecturerId}
                onChange={(e) => handleLecturerSelectChange(e.target.value)}
                className="w-full sm:w-auto border border-unand-300 bg-unand-50/50 text-slate-900 font-bold text-xs sm:text-sm rounded-xl px-3 py-2 focus:ring-2 focus:ring-unand-800 sm:min-w-[260px]"
              >
                {lecturers.map((lec) => (
                  <option key={lec.id} value={lec.id}>
                    {lec.namaGelar} ({lec.totalBeban || 0} Mhs) {lec.account ? `- @${lec.account.username}` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 6-Stage Interactive Pipeline Stepper (Tap any card to filter by stage on Mobile/Tablet/Desktop) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs px-0.5">
              <span className="font-bold text-slate-700">
                Ringkasan 6 Tahapan Pipeline (Ketuk tahap untuk memfilter):
              </span>
              {selectedStageFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedStageFilter('all')}
                  className="text-unand-800 hover:underline font-bold text-xs"
                >
                  Tampilkan Semua Tahap ({filteredStudents.length})
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
              {PIPELINE_STAGES.map((st) => {
                const stageCount = filteredStudents.filter((s) => s.tahapUtama === st.key).length;
                const pct =
                  filteredStudents.length > 0
                    ? Math.round((stageCount / filteredStudents.length) * 100)
                    : 0;
                const isSelected = selectedStageFilter === st.key;
                return (
                  <button
                    type="button"
                    key={st.key}
                    onClick={() =>
                      setSelectedStageFilter((prev) => (prev === st.key ? 'all' : st.key))
                    }
                    className={`text-left rounded-xl p-3 shadow-2xs flex flex-col justify-between transition border ${
                      isSelected
                        ? 'bg-unand-900 text-white border-unand-900 ring-2 ring-unand-700'
                        : 'bg-white border-slate-200 hover:border-unand-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isSelected ? 'text-gold-300' : 'text-slate-400'
                        }`}
                      >
                        Tahap {st.step}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isSelected
                            ? 'bg-white/20 text-white border-white/20'
                            : st.badgeClass
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>
                    <p
                      className={`font-bold text-xs mt-1 truncate w-full ${
                        isSelected ? 'text-white' : 'text-slate-800'
                      }`}
                      title={st.shortTitle}
                    >
                      {st.shortTitle}
                    </p>
                    <div className="mt-2 flex items-baseline justify-between w-full">
                      <span
                        className={`text-xl font-black ${
                          isSelected ? 'text-gold-300' : 'text-slate-900'
                        }`}
                      >
                        {stageCount}
                      </span>
                      <span
                        className={`text-[11px] ${
                          isSelected ? 'text-slate-200' : 'text-slate-400'
                        }`}
                      >
                        Mahasiswa
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search, Filter & View Mode Toolbar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari mahasiswa di pipeline (nama, NIM, judul, bidang)..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border rounded-xl focus:ring-2 focus:ring-unand-800 focus:outline-hidden"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2.5">
              {/* Role Filter */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <span className="text-slate-400 font-medium hidden sm:inline">Peran:</span>
                <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 p-0.5 bg-slate-50">
                  <button
                    onClick={() => setFilterRole('all')}
                    className={`px-2.5 py-1.5 sm:py-1 rounded-lg font-medium transition text-center ${
                      filterRole === 'all'
                        ? 'bg-unand-800 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Semua ({students.length})
                  </button>
                  <button
                    onClick={() => setFilterRole('utama')}
                    className={`px-2.5 py-1.5 sm:py-1 rounded-lg font-medium transition text-center ${
                      filterRole === 'utama'
                        ? 'bg-unand-800 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Utama ({countUtama})
                  </button>
                  <button
                    onClick={() => setFilterRole('pendamping')}
                    className={`px-2.5 py-1.5 sm:py-1 rounded-lg font-medium transition text-center ${
                      filterRole === 'pendamping'
                        ? 'bg-unand-800 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Pendamping ({countPendamping})
                  </button>
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-1.5 w-full sm:w-auto sm:border-l sm:border-slate-200 sm:pl-3">
                <span className="text-slate-400 font-medium hidden xl:inline">Tampilan:</span>
                <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl border border-slate-200 p-0.5 bg-slate-50">
                  <button
                    onClick={() => setViewMode('pipeline')}
                    className={`px-2.5 py-1.5 sm:py-1 rounded-lg font-medium transition flex items-center justify-center gap-1.5 ${
                      viewMode === 'pipeline'
                        ? 'bg-unand-800 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>Pipeline</span>
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`px-2.5 py-1.5 sm:py-1 rounded-lg font-medium transition flex items-center justify-center gap-1.5 ${
                      viewMode === 'grid'
                        ? 'bg-unand-800 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                    <span>Kartu</span>
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-2.5 py-1.5 sm:py-1 rounded-lg font-medium transition flex items-center justify-center gap-1.5 ${
                      viewMode === 'table'
                        ? 'bg-unand-800 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <TableIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Tabel</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Content Views */}
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              Memuat pipeline mahasiswa bimbingan...
            </div>
          ) : displayStudents.length === 0 ? (
            <div className="bg-white border rounded-2xl p-8 sm:p-12 text-center text-slate-400">
              <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-bold text-slate-800 text-base">
                Tidak ada mahasiswa bimbingan ditemukan
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                {selectedStageFilter !== 'all'
                  ? 'Tidak ada mahasiswa pada tahap yang dipilih. Ketuk "Tampilkan Semua Tahap" untuk melihat seluruh tahap.'
                  : 'Tambahkan mahasiswa bimbingan baru ke pipeline untuk mulai memantau tahapan tugas akhir.'}
              </p>
              {selectedStageFilter !== 'all' ? (
                <button
                  onClick={() => setSelectedStageFilter('all')}
                  className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-xs transition"
                >
                  Tampilkan Semua Tahap
                </button>
              ) : (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="mt-4 px-4 py-2 bg-unand-800 hover:bg-unand-900 text-white font-semibold rounded-xl text-xs transition inline-flex items-center gap-1.5 shadow-xs"
                >
                  <UserPlus className="w-3.5 h-3.5 text-gold-400" />
                  <span>+ Tambah Mahasiswa ke Pipeline</span>
                </button>
              )}
            </div>
          ) : viewMode === 'pipeline' ? (
            /* 1. Tampilan Kanban Pipeline 6 Tahapan (Responsive Mobile 1-Col, Tablet 2-Col, Laptop 3-Col, Wide 6-Col) */
            <div
              className={`grid gap-3.5 ${
                visiblePipelineStages.length === 1
                  ? 'grid-cols-1'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6'
              }`}
            >
              {visiblePipelineStages.map((stage) => {
                const stageIdx = PIPELINE_STAGES.findIndex((s) => s.key === stage.key);
                const stageStudents = filteredStudents.filter((s) => s.tahapUtama === stage.key);
                const prevStage = stageIdx > 0 ? PIPELINE_STAGES[stageIdx - 1] : null;
                const nextStage =
                  stageIdx < PIPELINE_STAGES.length - 1 ? PIPELINE_STAGES[stageIdx + 1] : null;

                return (
                  <div
                    key={stage.key}
                    className={`bg-slate-100/90 border ${stage.borderClass} rounded-2xl flex flex-col overflow-hidden shadow-2xs`}
                  >
                    {/* Stage Column Header */}
                    <div className={`${stage.headerClass} px-3.5 py-3 flex items-center justify-between`}>
                      <span className="font-bold text-xs block">{stage.title}</span>
                      <span className="bg-white/20 text-white font-black text-xs px-2.5 py-0.5 rounded-full">
                        {stageStudents.length} Mhs
                      </span>
                    </div>

                    {/* Cards inside Stage Column */}
                    <div className="p-2.5 space-y-2.5 flex-1">
                      {stageStudents.length === 0 ? (
                        <div className="py-8 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-center px-3 text-[11px] text-slate-400">
                          Belum ada mahasiswa pada tahap {stage.shortTitle}
                        </div>
                      ) : (
                        stageStudents.map((std) => {
                          const isUtama = std.pembimbingUtamaId === activeLecturerId;
                          const isMoving = movingStudentId === std.id;

                          return (
                            <div
                              key={std.id}
                              className="bg-white border border-slate-200/90 hover:border-unand-600 rounded-xl p-3.5 shadow-2xs transition space-y-2.5 flex flex-col justify-between"
                            >
                              <div className="space-y-1.5">
                                {/* Role & Status Badge */}
                                <div className="flex items-center justify-between gap-1 flex-wrap">
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      isUtama
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-blue-100 text-blue-800'
                                    }`}
                                  >
                                    {isUtama ? 'Utama' : 'Pendamping'}
                                  </span>
                                  <StatusBadge
                                    status={std.computedAttention?.status || std.statusPerhatian}
                                    label={std.computedAttention?.label}
                                    reasons={std.computedAttention?.reasons}
                                    size="sm"
                                  />
                                </div>

                                {/* Student Name & NIM */}
                                <div>
                                  <Link
                                    href={`/mahasiswa/${std.id}`}
                                    className="font-bold text-xs sm:text-sm text-slate-900 hover:text-unand-800 hover:underline block leading-snug"
                                  >
                                    {std.nama}
                                  </Link>
                                  <span className="font-mono text-[11px] text-slate-500">
                                    NIM {std.nim} &bull; Angk. {std.angkatan}
                                  </span>
                                </div>

                                {/* Thesis Title */}
                                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                                  {std.judulSkripsi ? (
                                    <p className="italic text-slate-700 line-clamp-2">
                                      &ldquo;{std.judulSkripsi}&rdquo;
                                    </p>
                                  ) : (
                                    <span className="text-amber-600 italic text-[11px]">
                                      (Judul belum diisi)
                                    </span>
                                  )}
                                </div>

                                {/* Dates */}
                                <div className="text-[11px] text-slate-500 space-y-0.5 pt-0.5">
                                  <div className="flex justify-between">
                                    <span>Target:</span>
                                    <span className="font-mono font-semibold text-slate-700">
                                      {std.targetSelesai || '-'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Lapor Terakhir:</span>
                                    <span className="font-mono text-slate-700">
                                      {std.tglLaporanTerakhir || '-'}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Pipeline Stage Move & Quick Actions */}
                              <div className="pt-2.5 border-t border-slate-100 space-y-2">
                                {/* Stage Shift Buttons */}
                                <div className="flex items-center justify-between gap-1.5">
                                  {prevStage ? (
                                    <button
                                      disabled={isMoving}
                                      onClick={() => handleMoveStage(std, prevStage.key)}
                                      className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition"
                                      title={`Kembalikan ke tahap ${prevStage.shortTitle}`}
                                    >
                                      <ChevronLeft className="w-3.5 h-3.5" />
                                      <span>Mundur</span>
                                    </button>
                                  ) : (
                                    <span />
                                  )}

                                  {nextStage && (
                                    <button
                                      disabled={isMoving}
                                      onClick={() => handleMoveStage(std, nextStage.key)}
                                      className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition shadow-2xs"
                                      title={`Majukan ke tahap ${nextStage.shortTitle}`}
                                    >
                                      <span>{isMoving ? '...' : 'Lanjut Tahap'}</span>
                                      <ChevronRight className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>

                                {/* Quick Report & Edit Row */}
                                <div className="flex items-center justify-between gap-1.5">
                                  <button
                                    onClick={() => setSelectedStudentForEditColumn(std)}
                                    className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>Kolom</span>
                                  </button>
                                  <button
                                    onClick={() => setSelectedStudentForReport(std)}
                                    className="flex-1 py-1.5 px-2 bg-unand-800 hover:bg-unand-900 text-white rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition"
                                  >
                                    <Send className="w-3.5 h-3.5" />
                                    <span>Lapor</span>
                                  </button>
                                  <Link
                                    href={`/mahasiswa/${std.id}`}
                                    className="p-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg"
                                    title="Buka Detail Mahasiswa"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </Link>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : viewMode === 'grid' ? (
            /* 2. Tampilan Kartu (Grid View) */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayStudents.map((std) => {
                const isUtama = std.pembimbingUtamaId === activeLecturerId;
                const otherAdvisor = isUtama ? std.pembimbingPendamping : std.pembimbingUtama;
                const otherAdvisorRole = isUtama ? 'Pembimbing Pendamping' : 'Pembimbing Utama';
                const latestRep = std.reports && std.reports.length > 0 ? std.reports[0] : null;

                return (
                  <div
                    key={std.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:border-unand-700 transition flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isUtama
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-blue-100 text-blue-800 border border-blue-200'
                          }`}
                        >
                          {isUtama ? 'Pembimbing Utama' : 'Pembimbing Pendamping'}
                        </span>
                        <StatusBadge
                          status={std.computedAttention?.status || std.statusPerhatian}
                          label={std.computedAttention?.label}
                          reasons={std.computedAttention?.reasons}
                          size="sm"
                        />
                      </div>

                      <Link
                        href={`/mahasiswa/${std.id}`}
                        className="font-bold text-base text-slate-900 hover:text-unand-800 transition block hover:underline"
                      >
                        {std.nama}
                      </Link>
                      <span className="font-mono text-xs text-slate-500">
                        NIM {std.nim} &bull; Angkatan {std.angkatan} (Smtr{' '}
                        {std.calculatedSemester || std.semesterManual || '-'})
                      </span>

                      <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider">
                            Judul Skripsi:
                          </span>
                          {std.bidangPenelitian && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 bg-slate-200 text-slate-700 rounded-md truncate max-w-[150px]">
                              {std.bidangPenelitian}
                            </span>
                          )}
                        </div>
                        <p className="font-medium text-slate-800 italic line-clamp-2">
                          {std.judulSkripsi ? (
                            `"${std.judulSkripsi}"`
                          ) : (
                            <span className="text-slate-400 not-italic">
                              (Belum diisi &bull; Klik &ldquo;Isi Kolom&rdquo; di bawah)
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="mt-3 space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Tahap Utama:</span>
                          <span className="font-semibold text-unand-900 capitalize bg-unand-50 px-2 py-0.5 rounded border border-unand-200 text-[11px]">
                            {(std.tahapUtama || '').replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Target Sidang/Selesai:</span>
                          <span className="font-medium text-slate-800">
                            {std.targetSelesai ? std.targetSelesai : <span className="text-slate-400">-</span>}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Rekan {otherAdvisorRole}:</span>
                          <span
                            className="font-medium text-slate-800 truncate max-w-[170px]"
                            title={otherAdvisor?.namaGelar || '-'}
                          >
                            {otherAdvisor?.namaGelar || '-'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Laporan Terakhir:</span>
                          <span className="font-mono text-slate-800">{std.tglLaporanTerakhir || '-'}</span>
                        </div>

                        {(std.noHp || std.email) && (
                          <div className="pt-1 flex items-center gap-2 text-[11px] text-slate-500">
                            {std.noHp && (
                              <span className="flex items-center gap-1 font-mono text-slate-700">
                                <Phone className="w-3 h-3 text-emerald-600" /> {std.noHp}
                              </span>
                            )}
                            {std.email && (
                              <span className="flex items-center gap-1 truncate text-slate-600">
                                <Mail className="w-3 h-3 text-blue-500 shrink-0" /> {std.email}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {latestRep?.hambatanUtama &&
                        latestRep.hambatanUtama !== 'Tidak ada hambatan signifikan.' && (
                          <div className="mt-2.5 p-2 bg-amber-50/80 border border-amber-200 rounded-lg text-[11px] text-amber-900">
                            <span className="font-bold block">Hambatan Lalu:</span>
                            <span className="line-clamp-2">{latestRep.hambatanUtama}</span>
                          </div>
                        )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex flex-col gap-2 text-xs">
                      <button
                        onClick={() => setSelectedStudentForEditColumn(std)}
                        className="w-full px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl font-bold transition flex items-center justify-center gap-1.5 shadow-2xs"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Isi Kolom Bimbingan</span>
                      </button>

                      <div className="flex items-center justify-between gap-1.5">
                        <Link
                          href={`/mahasiswa/${std.id}`}
                          className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl transition flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </Link>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedStudentForNoChange(std)}
                            className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-medium transition shadow-2xs flex items-center gap-1 text-[11px]"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Belum Berubah</span>
                          </button>

                          <button
                            onClick={() => setSelectedStudentForReport(std)}
                            className="px-3 py-1.5 bg-unand-800 hover:bg-unand-900 text-white rounded-xl font-semibold transition shadow-xs flex items-center gap-1"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Lapor</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* 3. Tampilan Tabel Kolom Bimbingan (Table View) */
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Tabel Isian Kolom Bimbingan Tugas Akhir
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tinjau dan isi seluruh kolom bimbingan mahasiswa tugas akhir dalam satu tabel ringkas.
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-unand-100 text-unand-900 rounded-lg shrink-0">
                  {displayStudents.length} Mahasiswa
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100/80 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3 w-10 text-center">No</th>
                      <th className="py-3 px-3 min-w-[180px]">Mahasiswa & NIM</th>
                      <th className="py-3 px-3 min-w-[120px]">Peran</th>
                      <th className="py-3 px-3 min-w-[220px]">Judul Skripsi</th>
                      <th className="py-3 px-3 min-w-[150px]">Bidang Penelitian</th>
                      <th className="py-3 px-3 min-w-[150px]">Tahap Utama</th>
                      <th className="py-3 px-3 min-w-[120px]">Target Sidang</th>
                      <th className="py-3 px-3 min-w-[150px]">Kontak Mahasiswa</th>
                      <th className="py-3 px-3 min-w-[110px]">Status</th>
                      <th className="py-3 px-3 min-w-[180px] text-center">Aksi Bimbingan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {displayStudents.map((std, idx) => {
                      const isUtama = std.pembimbingUtamaId === activeLecturerId;

                      return (
                        <tr key={std.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-3 text-center font-mono text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-3">
                            <Link
                              href={`/mahasiswa/${std.id}`}
                              className="font-bold text-slate-900 hover:text-unand-800 hover:underline block"
                            >
                              {std.nama}
                            </Link>
                            <span className="font-mono text-[11px] text-slate-500">
                              NIM {std.nim} &bull; Th {std.angkatan} (Smtr{' '}
                              {std.calculatedSemester || std.semesterManual || '-'})
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${
                                isUtama
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-blue-100 text-blue-800 border border-blue-200'
                              }`}
                            >
                              {isUtama ? 'Pembimbing Utama' : 'Pendamping'}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            {std.judulSkripsi ? (
                              <p className="line-clamp-2 italic text-slate-800" title={std.judulSkripsi}>
                                &ldquo;{std.judulSkripsi}&rdquo;
                              </p>
                            ) : (
                              <span className="text-amber-600 font-medium italic text-[11px]">
                                (Belum ada judul)
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            {std.bidangPenelitian ? (
                              <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-800 rounded font-medium text-[11px]">
                                {std.bidangPenelitian}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <span className="capitalize font-semibold text-unand-900 bg-unand-50 border border-unand-200 px-2 py-0.5 rounded text-[11px] inline-block">
                              {(std.tahapUtama || '').replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-800">
                            {std.targetSelesai || <span className="text-slate-400">-</span>}
                          </td>
                          <td className="py-3 px-3 text-[11px]">
                            {std.noHp || std.email ? (
                              <div className="space-y-0.5">
                                {std.noHp && (
                                  <a
                                    href={`https://wa.me/${std.noHp.replace(/[^0-9]/g, '')}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-emerald-700 hover:underline flex items-center gap-1 font-mono"
                                  >
                                    <Phone className="w-3 h-3" /> {std.noHp}
                                  </a>
                                )}
                                {std.email && (
                                  <a
                                    href={`mailto:${std.email}`}
                                    className="text-blue-600 hover:underline flex items-center gap-1 truncate max-w-[140px]"
                                  >
                                    <Mail className="w-3 h-3" /> {std.email}
                                  </a>
                                )}
                              </div>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <StatusBadge
                              status={std.computedAttention?.status || std.statusPerhatian}
                              label={std.computedAttention?.label}
                              reasons={std.computedAttention?.reasons}
                              size="sm"
                            />
                          </td>
                          <td className="py-3 px-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => setSelectedStudentForEditColumn(std)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold transition flex items-center gap-1 shadow-2xs text-[11px]"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Isi Kolom</span>
                              </button>
                              <button
                                onClick={() => setSelectedStudentForReport(std)}
                                className="px-2 py-1 bg-unand-800 hover:bg-unand-900 text-white rounded-lg font-semibold transition flex items-center gap-1 shadow-2xs text-[11px]"
                              >
                                <Send className="w-3 h-3" />
                                <span>Lapor</span>
                              </button>
                              <Link
                                href={`/mahasiswa/${std.id}`}
                                className="p-1 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-600 transition"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <AddStudentModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          currentUser={{
            ...currentUser,
            lecturerId: activeLecturerId || currentUser?.lecturerId,
          }}
          onSuccess={(newStd) => {
            fetchStudentsForLecturer(activeLecturerId);
            showNotification(
              `Mahasiswa ${newStd?.nama || ''} berhasil ditambahkan ke pipeline bimbingan!`
            );
          }}
        />
      )}

      {/* Edit Bimbingan Column Modal */}
      {selectedStudentForEditColumn && (
        <EditBimbinganModal
          isOpen={!!selectedStudentForEditColumn}
          onClose={() => setSelectedStudentForEditColumn(null)}
          student={selectedStudentForEditColumn}
          currentLecturerId={activeLecturerId || currentUser?.lecturerId}
          onSuccess={() => {
            fetchStudentsForLecturer(activeLecturerId);
            showNotification('Data kolom bimbingan berhasil diperbarui!');
          }}
        />
      )}

      {/* Quick Report Modal */}
      {selectedStudentForReport && (
        <QuickReportModal
          isOpen={!!selectedStudentForReport}
          onClose={() => setSelectedStudentForReport(null)}
          student={selectedStudentForReport}
          onSuccess={() => {
            fetchStudentsForLecturer(activeLecturerId);
            showNotification('Laporan kemajuan mahasiswa berhasil disimpan!');
          }}
          onReloadStudent={() => fetchStudentsForLecturer(activeLecturerId)}
        />
      )}

      {/* No Change Modal */}
      {selectedStudentForNoChange && (
        <NoChangeModal
          isOpen={!!selectedStudentForNoChange}
          onClose={() => setSelectedStudentForNoChange(null)}
          student={selectedStudentForNoChange}
          onSuccess={() => {
            fetchStudentsForLecturer(activeLecturerId);
            showNotification('Status Belum Ada Perubahan berhasil dicatat.');
          }}
        />
      )}
    </div>
  );
}
