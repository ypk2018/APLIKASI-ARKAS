import React, { useState } from 'react';
import { RKASItem, SchoolProfile } from '../types';
import { FileSpreadsheet, Plus, Search, Filter, Trash2, Edit3, Wallet, AlertCircle } from 'lucide-react';

interface RkasManagerProps {
  rkasItems: RKASItem[];
  setRkasItems: React.Dispatch<React.SetStateAction<RKASItem[]>>;
  profile: SchoolProfile;
}

export const RkasManager: React.FC<RkasManagerProps> = ({
  rkasItems,
  setRkasItems,
  profile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStandard, setSelectedStandard] = useState('All');
  const [selectedTriwulan, setSelectedTriwulan] = useState('All');

  const totalAnggaran = rkasItems.reduce((acc, i) => acc + i.totalAnggaran, 0);
  const sisaPagu = profile.paguBosp - totalAnggaran;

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
    const matchesSearch = item.namaKegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.uraianBelanja.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.kodeRekening.includes(searchQuery);
    const matchesStandard = selectedStandard === 'All' || item.standarSNP === selectedStandard;
    const matchesTriwulan = selectedTriwulan === 'All' || item.triwulan.toString() === selectedTriwulan;
    return matchesSearch && matchesStandard && matchesTriwulan;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header & Financial Status */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            <span>Penyusunan Rencana Kegiatan & Anggaran Sekolah (RKAS)</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Kelola rincian anggaran belanja berdasarkan Standar Nasional Pendidikan (SNP) dan sinkronisasi pagu BOSP.
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <span className="text-xs text-slate-400 block">Sisa Pagu BOSP</span>
            <span className={`text-base font-bold ${sisaPagu < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
              Rp {sisaPagu.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Cari kegiatan, uraian, atau kode rekening..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={selectedStandard}
            onChange={(e) => setSelectedStandard(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-700 font-medium"
          >
            <option value="All">Semua Standar SNP</option>
            {standardsList.map(std => (
              <option key={std} value={std}>{std}</option>
            ))}
          </select>

          <select
            value={selectedTriwulan}
            onChange={(e) => setSelectedTriwulan(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-700 font-medium"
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
                <th className="py-3.5 px-4">Kode & Kegiatan</th>
                <th className="py-3.5 px-4">Standar SNP</th>
                <th className="py-3.5 px-4">Klasifikasi</th>
                <th className="py-3.5 px-4">Volume & Satuan</th>
                <th className="py-3.5 px-4 text-right">Harga Satuan</th>
                <th className="py-3.5 px-4 text-right">Total Anggaran</th>
                <th className="py-3.5 px-4 text-center">TW</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Tidak ada kegiatan RKAS yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const badgeColor = 
                    item.classification === 'Prioritas' ? 'bg-rose-100 text-rose-700' :
                    item.classification === 'Unggulan' ? 'bg-indigo-100 text-indigo-700' :
                    'bg-emerald-100 text-emerald-700';

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-[11px] text-slate-400 block">{item.kodeRekening}</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{item.namaKegiatan}</span>
                        <span className="text-[11px] text-slate-500 line-clamp-1">{item.uraianBelanja}</span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">
                        {item.standarSNP}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${badgeColor}`}>
                          {item.classification}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {item.volume} {item.satuan}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-slate-700">
                        Rp {item.hargaSatuan.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                        Rp {item.totalAnggaran.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-700">
                        TW {item.triwulan}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => setRkasItems(prev => prev.filter(i => i.id !== item.id))}
                          className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
