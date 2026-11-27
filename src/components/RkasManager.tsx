import React, { useState } from 'react';
import { RKASItem, SchoolProfile, ImportMetadata, ProgramClassification } from '../types';
import {
  FileSpreadsheet,
  Plus,
  Search,
  Trash2,
  Edit3,
  FileText,
  BookOpen,
  Star,
  Building2,
  Upload,
  RefreshCw,
  Download,
  Calendar,
} from 'lucide-react';
import { allocateRkasToPagu, inferKodeProgramArkas } from '../utils/rkasAllocator';

interface RkasManagerProps {
  rkasItems: RKASItem[];
  setRkasItems: React.Dispatch<React.SetStateAction<RKASItem[]>>;
  profile: SchoolProfile;
  importMetadata: ImportMetadata;
  setActiveTab: (tab: string) => void;
}

export const RkasManager: React.FC<RkasManagerProps> = ({
  rkasItems,
  setRkasItems,
  profile,
  importMetadata,
  setActiveTab,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStandard, setSelectedStandard] = useState('All');
  const [selectedTriwulan, setSelectedTriwulan] = useState('All');
  const [selectedSource, setSelectedSource] = useState('All');
  const [selectedClassification, setSelectedClassification] = useState('All');
  const [editingItem, setEditingItem] = useState<RKASItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const totalAnggaran = rkasItems.reduce((acc, i) => acc + i.totalAnggaran, 0);
  const sisaPagu = profile.paguBosp - totalAnggaran;
  const satuanPerSiswa = profile.satuanBospPerSiswa || 1200000;

  const arkasItems = rkasItems.filter(i => i.sumberData === 'RAPBS/ARKAS' || !i.sumberData);
  const raportItems = rkasItems.filter(i => i.sumberData === 'Rapor Pendidikan');
  const prioritasItems = rkasItems.filter(i => i.classification === 'Prioritas');
  const unggulanItems = rkasItems.filter(i => i.classification === 'Unggulan');
  const pilihanItems = rkasItems.filter(i => i.classification === 'Pilihan');

  const prioritasTotal = prioritasItems.reduce((a, b) => a + b.totalAnggaran, 0);
  const unggulanTotal = unggulanItems.reduce((a, b) => a + b.totalAnggaran, 0);
  const pilihanTotal = pilihanItems.reduce((a, b) => a + b.totalAnggaran, 0);

  const pct = (val: number) => (profile.paguBosp > 0 ? Math.round((val / profile.paguBosp) * 100) : 0);

  const standardsList = [
    'Standar Isi',
    'Standar Proses',
    'Standar Kompetensi Lulusan',
    'Standar Pendidik & Tenaga Kependidikan',
    'Standar Sarana & Prasarana',
    'Standar Pengelolaan',
    'Standar Pembiayaan',
    'Standar Penilaian'
  ];

  const filteredItems = rkasItems.filter(item => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.namaKegiatan.toLowerCase().includes(q) ||
      item.uraianBelanja.toLowerCase().includes(q) ||
      item.kodeRekening.includes(searchQuery) ||
      (item.kodeProgramArkas || '').includes(searchQuery) ||
      (item.indikatorRapor || '').toLowerCase().includes(q);
    const matchesStandard = selectedStandard === 'All' || item.standarSNP === selectedStandard;
    const matchesTriwulan = selectedTriwulan === 'All' || item.triwulan.toString() === selectedTriwulan;
    const matchesSource = selectedSource === 'All' || (item.sumberData || 'RAPBS/ARKAS') === selectedSource;
    const matchesClass = selectedClassification === 'All' || item.classification === selectedClassification;
    return matchesSearch && matchesStandard && matchesTriwulan && matchesSource && matchesClass;
  });

  const handleAutoAllocateToPagu = () => {
    setRkasItems(prev => allocateRkasToPagu(prev, profile.paguBosp));
  };

  const handleExportCsvArkas = () => {
    const headers = [
      'Kode Program ARKAS',
      'Kode Rekening',
      'Standar SNP',
      'Nama Kegiatan',
      'Uraian Belanja',
      'Klasifikasi Program',
      'Sumber Data',
      'Jadwal Pelaksanaan',
      'Triwulan',
      'Volume',
      'Satuan',
      'Tarif Harga (Rp)',
      'Total Anggaran (Rp)',
    ];
    const rows = rkasItems.map(item => [
      item.kodeProgramArkas || inferKodeProgramArkas(item.standarSNP, item.namaKegiatan),
      item.kodeRekening,
      item.standarSNP,
      item.namaKegiatan,
      item.uraianBelanja,
      item.classification,
      item.sumberData || 'RAPBS/ARKAS',
      item.jadwalBulan || `Triwulan ${item.triwulan}`,
      `TW ${item.triwulan}`,
      String(item.volume),
      item.satuan,
      String(item.hargaSatuan),
      String(item.totalAnggaran),
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RKAS_Siap_Input_ARKAS_${profile.namaSekolah.replace(/\s+/g, '_')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenNewModal = () => {
    setEditingItem({
      id: `rkas-${Date.now()}`,
      kodeProgramArkas: '02.03.01',
      kodeRekening: '5.1.02.02.01.0001',
      namaKegiatan: '',
      standarSNP: 'Standar Proses',
      uraianBelanja: '',
      volume: 1,
      satuan: 'Paket',
      hargaSatuan: 2500000,
      totalAnggaran: 2500000,
      triwulan: 1,
      jadwalBulan: 'Januari - Maret (TW I)',
      urgencyScore: 80,
      impactScore: 80,
      raporAlignmentScore: 80,
      totalRating: 80,
      classification: 'Prioritas',
      sumberData: 'Manual',
      indikatorRapor: 'Input Penyusunan RKAS',
    });
    setIsModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const totalRating = Number(
      ((editingItem.urgencyScore * 0.4) + (editingItem.impactScore * 0.4) + (editingItem.raporAlignmentScore * 0.2)).toFixed(1)
    );
    let classification: ProgramClassification = 'Pilihan';
    if (totalRating >= 80 || editingItem.urgencyScore >= 90) {
      classification = 'Prioritas';
    } else if (totalRating >= 65) {
      classification = 'Unggulan';
    }

    const updated: RKASItem = {
      ...editingItem,
      kodeProgramArkas:
        editingItem.kodeProgramArkas || inferKodeProgramArkas(editingItem.standarSNP, editingItem.namaKegiatan),
      totalAnggaran: editingItem.volume * editingItem.hargaSatuan,
      totalRating,
      classification,
    };

    if (rkasItems.some(i => i.id === updated.id)) {
      setRkasItems(prev => prev.map(i => (i.id === updated.id ? updated : i)));
    } else {
      setRkasItems(prev => [updated, ...prev]);
    }
    setIsModalOpen(false);
    setEditingItem(null);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header & Financial Status */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            <span>Penyusunan RKAS Siap ARKAS Kemendikdasmen (Tingkat SMP)</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Pagu BOS Reguler ({profile.jumlahSiswa} siswa × Rp {satuanPerSiswa.toLocaleString('id-ID')} = <strong className="text-emerald-700">Rp {profile.paguBosp.toLocaleString('id-ID')}</strong>) teralokasi otomatis berdasarkan kepentingan Prioritas, Unggulan, dan Pilihan beserta jadwal pelaksanaannya.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-slate-400 block">Total Anggaran RKAS</span>
            <span className="text-base font-bold text-slate-900">
              Rp {totalAnggaran.toLocaleString('id-ID')}
            </span>
          </div>
          <div className="text-right border-l border-slate-200 pl-3">
            <span className="text-xs text-slate-400 block">Sisa Pagu BOSP</span>
            <span className={`text-base font-bold ${sisaPagu < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
              Rp {sisaPagu.toLocaleString('id-ID')}
            </span>
          </div>
          <button
            onClick={handleAutoAllocateToPagu}
            className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-3.5 py-2.5 rounded-xl text-xs transition flex items-center space-x-1.5"
            title="Hitung ulang porsi anggaran & jadwal seluruh kegiatan agar sesuai Pagu BOSP"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sesuaikan ke Pagu</span>
          </button>
          <button
            onClick={handleExportCsvArkas}
            className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-3.5 py-2.5 rounded-xl text-xs transition flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV ARKAS</span>
          </button>
          <button
            onClick={handleOpenNewModal}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-3.5 py-2.5 rounded-xl text-xs transition shadow-md shadow-emerald-600/30 flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kegiatan</span>
          </button>
        </div>
      </div>

      {/* Imported Data Overview Panel (RAPBS/ARKAS & Rapor Pendidikan) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* School & Source Documents Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <span>Profil & Dokumen Input Data</span>
            </h3>
            <button
              onClick={() => setActiveTab('dapodik')}
              className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 flex items-center space-x-1"
            >
              <Upload className="w-3 h-3" />
              <span>Ubah / Upload</span>
            </button>
          </div>
          <div className="text-xs space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-500">Sekolah (NPSN):</span>
              <span className="font-bold text-slate-800">{profile.namaSekolah} ({profile.npsn})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Kepala Sekolah:</span>
              <span className="font-semibold text-slate-800">{profile.kepalaSekolah}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">NIP / Siswa BOS:</span>
              <span className="font-mono text-slate-700">{profile.nipKepalaSekolah} • {profile.jumlahSiswa} siswa</span>
            </div>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between bg-blue-50/70 border border-blue-100 px-3 py-1.5 rounded-lg">
              <span className="flex items-center space-x-1.5 text-blue-800 font-medium truncate">
                <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="truncate">{importMetadata.arkasFileName}</span>
              </span>
              <span className="font-bold text-blue-700 shrink-0 ml-2">{arkasItems.length} item</span>
            </div>
            <div className="flex items-center justify-between bg-emerald-50/70 border border-emerald-100 px-3 py-1.5 rounded-lg">
              <span className="flex items-center space-x-1.5 text-emerald-800 font-medium truncate">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{importMetadata.raportFileName}</span>
              </span>
              <span className="font-bold text-emerald-700 shrink-0 ml-2">{raportItems.length} item</span>
            </div>
          </div>
        </div>

        {/* Rapor Pendidikan Indicators Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-3">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <span>Indikator Rapor Pendidikan</span>
          </h3>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-slate-500 block">Literasi</span>
              <span className="text-sm font-bold text-emerald-700">{profile.raporPendidikan.literasi} / 100</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-slate-500 block">Numerasi</span>
              <span className="text-sm font-bold text-amber-600">{profile.raporPendidikan.numerasi} / 100</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-slate-500 block">Karakter</span>
              <span className="text-sm font-bold text-emerald-700">{profile.raporPendidikan.karakter} / 100</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-slate-500 block">Iklim Keamanan</span>
              <span className="text-sm font-bold text-indigo-700">{profile.raporPendidikan.iklimKeamanan} / 100</span>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Rekomendasi PBD Rapor Pendidikan otomatis dipetakan ke kode program ARKAS Kemendikdasmen.
          </p>
        </div>

        {/* Classification Budget & Schedule Summary Card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Anggaran &amp; Jadwal per Kepentingan</span>
            </h3>
            <button
              onClick={() => setActiveTab('rating')}
              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Atur Ranking →
            </button>
          </div>

          <div className="bg-rose-50 border border-rose-100 px-3 py-2 rounded-xl text-xs">
            <div className="flex justify-between items-center">
              <span className="font-bold text-rose-800">Prioritas ({prioritasItems.length} • {pct(prioritasTotal)}%)</span>
              <span className="font-extrabold text-rose-700">Rp {prioritasTotal.toLocaleString('id-ID')}</span>
            </div>
            <div className="text-[11px] text-rose-700 flex items-center space-x-1 mt-0.5">
              <Calendar className="w-3 h-3" />
              <span>Jadwal: TW I–IV (Januari - Desember / Rutin &amp; Mendesak)</span>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 px-3 py-2 rounded-xl text-xs">
            <div className="flex justify-between items-center">
              <span className="font-bold text-indigo-800">Unggulan ({unggulanItems.length} • {pct(unggulanTotal)}%)</span>
              <span className="font-extrabold text-indigo-700">Rp {unggulanTotal.toLocaleString('id-ID')}</span>
            </div>
            <div className="text-[11px] text-indigo-700 flex items-center space-x-1 mt-0.5">
              <Calendar className="w-3 h-3" />
              <span>Jadwal: TW II–III (April - September / Peningkatan Mutu)</span>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-100 px-3 py-2 rounded-xl text-xs">
            <div className="flex justify-between items-center">
              <span className="font-bold text-emerald-800">Pilihan ({pilihanItems.length} • {pct(pilihanTotal)}%)</span>
              <span className="font-extrabold text-emerald-700">Rp {pilihanTotal.toLocaleString('id-ID')}</span>
            </div>
            <div className="text-[11px] text-emerald-700 flex items-center space-x-1 mt-0.5">
              <Calendar className="w-3 h-3" />
              <span>Jadwal: TW III–IV (Juli - Desember / Ekskul &amp; P5)</span>
            </div>
          </div>
        </div>

      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Cari kegiatan, kode program, rekening..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-medium"
          >
            <option value="All">Semua Sumber Data</option>
            <option value="RAPBS/ARKAS">RAPBS/ARKAS</option>
            <option value="Rapor Pendidikan">Rapor Pendidikan</option>
            <option value="Manual">Input Manual</option>
          </select>

          <select
            value={selectedClassification}
            onChange={(e) => setSelectedClassification(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-medium"
          >
            <option value="All">Semua Kepentingan</option>
            <option value="Prioritas">Prioritas</option>
            <option value="Unggulan">Unggulan</option>
            <option value="Pilihan">Pilihan</option>
          </select>

          <select
            value={selectedStandard}
            onChange={(e) => setSelectedStandard(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-medium"
          >
            <option value="All">Semua Standar SNP</option>
            {standardsList.map(std => (
              <option key={std} value={std}>{std}</option>
            ))}
          </select>

          <select
            value={selectedTriwulan}
            onChange={(e) => setSelectedTriwulan(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 font-medium"
          >
            <option value="All">Semua Triwulan</option>
            <option value="1">Triwulan I</option>
            <option value="2">Triwulan II</option>
            <option value="3">Triwulan III</option>
            <option value="4">Triwulan IV</option>
          </select>
        </div>
      </div>

      {/* RKAS Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Kode Program &amp; Rekening</th>
                <th className="py-3.5 px-4">Kegiatan &amp; Uraian Belanja</th>
                <th className="py-3.5 px-4">Sumber &amp; Indikator</th>
                <th className="py-3.5 px-4">Kepentingan &amp; Skor</th>
                <th className="py-3.5 px-4">Jadwal Pelaksanaan</th>
                <th className="py-3.5 px-4">Volume &amp; Satuan</th>
                <th className="py-3.5 px-4 text-right">Tarif Harga</th>
                <th className="py-3.5 px-4 text-right">Total Anggaran</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    Tidak ada kegiatan RKAS yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const badgeColor = 
                    item.classification === 'Prioritas' ? 'bg-rose-100 text-rose-700' :
                    item.classification === 'Unggulan' ? 'bg-indigo-100 text-indigo-700' :
                    'bg-emerald-100 text-emerald-700';

                  const sourceLabel = item.sumberData || 'RAPBS/ARKAS';
                  const sourceColor =
                    sourceLabel === 'Rapor Pendidikan'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : sourceLabel === 'Manual'
                      ? 'bg-slate-100 text-slate-700 border-slate-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200';

                  const kodeProgram = item.kodeProgramArkas || inferKodeProgramArkas(item.standarSNP, item.namaKegiatan);

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-mono text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded block w-fit">
                          Prog: {kodeProgram}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 block mt-1">{item.kodeRekening}</span>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <span className="font-bold text-slate-900 block">{item.namaKegiatan}</span>
                        <span className="text-[11px] text-slate-500 line-clamp-1">{item.uraianBelanja}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{item.standarSNP}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${sourceColor}`}>
                          {sourceLabel}
                        </span>
                        {item.indikatorRapor && (
                          <span className="block text-[11px] text-slate-500 mt-1">{item.indikatorRapor}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-block ${badgeColor}`}>
                          {item.classification}
                        </span>
                        <span className="block text-[11px] text-slate-500 mt-1 font-semibold">
                          Skor: {item.totalRating}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 block">TW {item.triwulan}</span>
                        <span className="text-[11px] text-slate-500 block">
                          {item.jadwalBulan || `Triwulan ${item.triwulan}`}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {item.volume} {item.satuan}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-slate-700 whitespace-nowrap">
                        Rp {item.hargaSatuan.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                        Rp {item.totalAnggaran.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => { setEditingItem(item); setIsModalOpen(true); }}
                            className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setRkasItems(prev => prev.filter(i => i.id !== item.id))}
                            className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {rkasItems.some(i => i.id === editingItem.id) ? 'Edit Kegiatan RKAS' : 'Tambah Kegiatan RKAS Baru'}
            </h3>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kegiatan</label>
                <input 
                  type="text"
                  required
                  value={editingItem.namaKegiatan}
                  onChange={(e) => setEditingItem({ ...editingItem, namaKegiatan: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kode Program ARKAS</label>
                  <input 
                    type="text"
                    value={editingItem.kodeProgramArkas || ''}
                    placeholder="06.07.01"
                    onChange={(e) => setEditingItem({ ...editingItem, kodeProgramArkas: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kode Rekening</label>
                  <input 
                    type="text"
                    value={editingItem.kodeRekening}
                    onChange={(e) => setEditingItem({ ...editingItem, kodeRekening: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Standar SNP</label>
                  <select
                    value={editingItem.standarSNP}
                    onChange={(e) => setEditingItem({ ...editingItem, standarSNP: e.target.value as RKASItem['standarSNP'] })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800"
                  >
                    {standardsList.map(std => (
                      <option key={std} value={std}>{std}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sumber Data</label>
                  <select
                    value={editingItem.sumberData || 'RAPBS/ARKAS'}
                    onChange={(e) => setEditingItem({ ...editingItem, sumberData: e.target.value as RKASItem['sumberData'] })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800"
                  >
                    <option value="RAPBS/ARKAS">RAPBS/ARKAS</option>
                    <option value="Rapor Pendidikan">Rapor Pendidikan</option>
                    <option value="ARKAS & Rapor">ARKAS &amp; Rapor</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Triwulan</label>
                  <select
                    value={editingItem.triwulan}
                    onChange={(e) => setEditingItem({ ...editingItem, triwulan: Number(e.target.value) as RKASItem['triwulan'] })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800"
                  >
                    <option value={1}>Triwulan I</option>
                    <option value={2}>Triwulan II</option>
                    <option value={3}>Triwulan III</option>
                    <option value={4}>Triwulan IV</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Jadwal Bulan</label>
                  <input 
                    type="text"
                    value={editingItem.jadwalBulan || ''}
                    placeholder="Jan - Des"
                    onChange={(e) => setEditingItem({ ...editingItem, jadwalBulan: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Uraian Belanja</label>
                <textarea 
                  rows={2}
                  value={editingItem.uraianBelanja}
                  onChange={(e) => setEditingItem({ ...editingItem, uraianBelanja: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                ></textarea>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Volume</label>
                  <input 
                    type="number"
                    value={editingItem.volume}
                    onChange={(e) => {
                      const vol = parseInt(e.target.value) || 0;
                      setEditingItem({ ...editingItem, volume: vol, totalAnggaran: vol * editingItem.hargaSatuan });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan</label>
                  <input 
                    type="text"
                    value={editingItem.satuan}
                    onChange={(e) => setEditingItem({ ...editingItem, satuan: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Harga Satuan (Rp)</label>
                  <input 
                    type="number"
                    value={editingItem.hargaSatuan}
                    onChange={(e) => {
                      const harga = parseInt(e.target.value) || 0;
                      setEditingItem({ ...editingItem, hargaSatuan: harga, totalAnggaran: editingItem.volume * harga });
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                  />
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex justify-between items-center text-sm font-bold text-emerald-900">
                <span>Total Anggaran:</span>
                <span>Rp {editingItem.totalAnggaran.toLocaleString('id-ID')}</span>
              </div>

              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 transition shadow-sm"
                >
                  Simpan Kegiatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
