import React from 'react';
import { SchoolProfile, RKASItem } from '../types';
import { 
  Wallet, 
  TrendingUp, 
  CheckCircle, 
  Star, 
  Award, 
  Layers, 
  FileCheck, 
  ArrowUpRight, 
  Building2, 
  Users, 
  BookOpen,
  AlertCircle
} from 'lucide-react';

interface DashboardProps {
  profile: SchoolProfile;
  rkasItems: RKASItem[];
  setActiveTab: (tab: string) => void;
  isSynced: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  profile,
  rkasItems,
  setActiveTab,
  isSynced,
}) => {
  // Calculations
  const totalPagu = profile.paguBosp;
  const totalAnggaranRKAS = rkasItems.reduce((acc, item) => acc + item.totalAnggaran, 0);
  const sisaAnggaran = totalPagu - totalAnggaranRKAS;
  const percentageUsed = Math.min(100, Math.round((totalAnggaranRKAS / totalPagu) * 100));

  const prioritasItems = rkasItems.filter(i => i.classification === 'Prioritas');
  const unggulanItems = rkasItems.filter(i => i.classification === 'Unggulan');
  const pilihanItems = rkasItems.filter(i => i.classification === 'Pilihan');

  const prioritasBudget = prioritasItems.reduce((acc, i) => acc + i.totalAnggaran, 0);
  const unggulanBudget = unggulanItems.reduce((acc, i) => acc + i.totalAnggaran, 0);
  const pilihanBudget = pilihanItems.reduce((acc, i) => acc + i.totalAnggaran, 0);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-700/60 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-1/4 -translate-y-1/4 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-semibold tracking-wider uppercase mb-2">
              <Building2 className="w-4 h-4" />
              <span>Sistem Perencanaan & Pelaporan Keuangan Sekolah</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Selamat Datang di ARKAS Pintar, {profile.namaSekolah}
            </h1>
            <p className="text-slate-300 text-sm mt-2 max-w-2xl leading-relaxed">
              Integrasi otomatis data Dapodik sekolah untuk penyusunan RKAS yang akurat, transparan, dan terklasifikasi secara otomatis ke dalam <strong className="text-emerald-400">Program Prioritas</strong>, <strong className="text-indigo-400">Unggulan</strong>, dan <strong className="text-teal-400">Pilihan</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab('rating')}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2.5 rounded-xl text-sm transition shadow-lg shadow-emerald-600/30 flex items-center space-x-2"
            >
              <Star className="w-4 h-4 text-emerald-200" />
              <span>Perankingan Program</span>
            </button>
            <button
              onClick={() => setActiveTab('rkas')}
              className="bg-slate-700/80 hover:bg-slate-700 text-white font-medium px-4 py-2.5 rounded-xl text-sm transition border border-slate-600 flex items-center space-x-2"
            >
              <FileCheck className="w-4 h-4 text-slate-300" />
              <span>Kelola RKAS</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dapodik Status Alert */}
      {!isSynced && (
        <div className="bg-amber-950/40 border border-amber-600/40 rounded-xl p-4 flex items-center justify-between text-amber-200">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
            <p className="text-sm">
              Data Dapodik belum disinkronisasi penuh. Gunakan tombol di bawah untuk memuat data profil sekolah terbaru.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('dapodik')}
            className="text-xs bg-amber-600 hover:bg-amber-500 text-white font-semibold px-3 py-1.5 rounded-lg transition shrink-0"
          >
            Sinkronisasi Sekarang
          </button>
        </div>
      )}

      {/* Top Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pagu BOSP 2026</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-900">
              Rp {totalPagu.toLocaleString('id-ID')}
            </h3>
            <p className="text-xs text-slate-500 mt-1 flex items-center">
              <Users className="w-3.5 h-3.5 mr-1 text-slate-400" />
              Berdasarkan {profile.jumlahSiswa} siswa Dapodik
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Anggaran RKAS</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-900">
              Rp {totalAnggaranRKAS.toLocaleString('id-ID')}
            </h3>
            <div className="mt-2 flex items-center space-x-2">
              <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${percentageUsed > 100 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                  style={{ width: `${Math.min(100, percentageUsed)}%` }}
                ></div>
              </div>
              <span className="text-xs font-bold text-slate-600">{percentageUsed}%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sisa Pagu Anggaran</span>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${sisaAnggaran < 0 ? 'bg-rose-50 text-rose-600' : 'bg-teal-50 text-teal-600'}`}>
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className={`text-2xl font-bold ${sisaAnggaran < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              Rp {sisaAnggaran.toLocaleString('id-ID')}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {sisaAnggaran === 0
                ? 'Tersalur 100% (Tidak ada saldo sisa)'
                : sisaAnggaran > 0
                ? 'Tersedia untuk penyesuaian ke program'
                : 'Defisit anggaran terdeteksi'}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Program RKAS</span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <h3 className="text-2xl font-bold text-slate-900">
              {rkasItems.length} <span className="text-sm font-normal text-slate-500">Kegiatan</span>
            </h3>
            <button 
              onClick={() => setActiveTab('rating')}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold flex items-center"
            >
              Lihat Rating <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>
        </div>

      </div>

      {/* Program Classification Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Prioritas */}
        <div className="bg-gradient-to-br from-rose-50/70 to-white rounded-2xl p-6 border border-rose-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-bl-full pointer-events-none"></div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h4 className="font-bold text-slate-900 text-base">Program Prioritas</h4>
            </div>
            <span className="text-xs font-semibold bg-rose-100 text-rose-700 px-2.5 py-1 rounded-full">
              {prioritasItems.length} Kegiatan
            </span>
          </div>
          <p className="text-xs text-slate-600 mb-4">
            Kegiatan operasional utama, standar minimum, dan pemenuhan layanan dasar wajib sekolah.
          </p>
          <div className="bg-white rounded-xl p-3 border border-rose-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Total Anggaran</span>
            <span className="text-sm font-bold text-rose-700">Rp {prioritasBudget.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Unggulan */}
        <div className="bg-gradient-to-br from-indigo-50/70 to-white rounded-2xl p-6 border border-indigo-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-bl-full pointer-events-none"></div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h4 className="font-bold text-slate-900 text-base">Program Unggulan</h4>
            </div>
            <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full">
              {unggulanItems.length} Kegiatan
            </span>
          </div>
          <p className="text-xs text-slate-600 mb-4">
            Program Field Trip edukasi, Program Literasi, Program Numerasi, serta peningkatan kompetensi guru.
          </p>
          <div className="bg-white rounded-xl p-3 border border-indigo-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Total Anggaran</span>
            <span className="text-sm font-bold text-indigo-700">Rp {unggulanBudget.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Pilihan */}
        <div className="bg-gradient-to-br from-emerald-50/70 to-white rounded-2xl p-6 border border-emerald-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-bl-full pointer-events-none"></div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm">
                3
              </div>
              <h4 className="font-bold text-slate-900 text-base">Program Pilihan</h4>
            </div>
            <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
              {pilihanItems.length} Kegiatan
            </span>
          </div>
          <p className="text-xs text-slate-600 mb-4">
            Kegiatan ekstrakurikuler lainnya (kesenian, pramuka, olahraga, klub sains/bahasa) dan lomba prestasi.
          </p>
          <div className="bg-white rounded-xl p-3 border border-emerald-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Total Anggaran</span>
            <span className="text-sm font-bold text-emerald-700">Rp {pilihanBudget.toLocaleString('id-ID')}</span>
          </div>
        </div>

      </div>

      {/* Dapodik School Info & Rapor Pendidikan Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* School Profile Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              <span>Profil Sekolah Dapodik</span>
            </h3>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded">
              {profile.statusSekolah}
            </span>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">NPSN</span>
              <span className="font-semibold text-slate-800">{profile.npsn}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Bentuk Pend.</span>
              <span className="font-semibold text-slate-800">{profile.bentukPendidikan}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Kepala Sekolah</span>
              <span className="font-semibold text-slate-800 text-right">{profile.kepalaSekolah}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Jumlah Siswa</span>
              <span className="font-semibold text-slate-800">{profile.jumlahSiswa} Siswa</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Rombel / Guru</span>
              <span className="font-semibold text-slate-800">{profile.jumlahRombel} Rombel / {profile.jumlahGuru} Guru</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Wilayah</span>
              <span className="font-semibold text-slate-800">{profile.kecamatan}, {profile.kabupaten}</span>
            </div>
          </div>
        </div>

        {/* Rapor Pendidikan Indicators */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <span>Indikator Prioritas Rapor Pendidikan</span>
              </h3>
              <span className="text-xs text-indigo-600 bg-indigo-50 font-medium px-2 py-1 rounded-lg">
                Sinkron Dapodik & Rapor Pend.
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-6">
              Skor penjenjangan kegiatan RKAS dialokasikan berdasarkan rekomendasi peningkatan rapor pendidikan di bawah ini:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-semibold text-slate-700">Kemampuan Literasi</span>
                  <span className="text-xs font-bold text-emerald-600">{profile.raporPendidikan.literasi} / 100</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${profile.raporPendidikan.literasi}%` }}></div>
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">Status: Baik (Prioritas Pengadaan Buku)</span>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-semibold text-slate-700">Kemampuan Numerasi</span>
                  <span className="text-xs font-bold text-amber-600">{profile.raporPendidikan.numerasi} / 100</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: `${profile.raporPendidikan.numerasi}%` }}></div>
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">Status: Sedang (Perlu Intervensi Anggaran)</span>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-semibold text-slate-700">Indeks Karakter</span>
                  <span className="text-xs font-bold text-emerald-600">{profile.raporPendidikan.karakter} / 100</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${profile.raporPendidikan.karakter}%` }}></div>
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">Status: Baik (Kegiatan Profil Pelajar Pancasila)</span>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-semibold text-slate-700">Iklim Keamanan Sekolah</span>
                  <span className="text-xs font-bold text-indigo-600">{profile.raporPendidikan.iklimKeamanan} / 100</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${profile.raporPendidikan.iklimKeamanan}%` }}></div>
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">Status: Baik (Pemeliharaan & Keamanan)</span>
              </div>

            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
