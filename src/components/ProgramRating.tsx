import React, { useState } from 'react';
import { RKASItem } from '../types';
import { Star, Plus, Edit3, Trash2, RefreshCw } from 'lucide-react';
import { allocateRkasToPagu, classifyFromScores, getScheduleForClassification } from '../utils/rkasAllocator';

interface ProgramRatingProps {
  rkasItems: RKASItem[];
  setRkasItems: React.Dispatch<React.SetStateAction<RKASItem[]>>;
  paguBosp: number;
}

export const ProgramRating: React.FC<ProgramRatingProps> = ({
  rkasItems,
  setRkasItems,
  paguBosp,
}) => {
  const [filterClass, setFilterClass] = useState<string>('All');
  const [editingItem, setEditingItem] = useState<RKASItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Handle rating change & auto-classification
  const handleUpdateScore = (id: string, urgency: number, impact: number, alignment: number) => {
    setRkasItems(prev => prev.map((item, idx) => {
      if (item.id === id) {
        const { totalRating, classification } = classifyFromScores(urgency, impact, alignment);

        const schedule =
          classification !== item.classification
            ? getScheduleForClassification(classification, item.namaKegiatan, idx)
            : { triwulan: item.triwulan, jadwalBulan: item.jadwalBulan };

        return {
          ...item,
          urgencyScore: urgency,
          impactScore: impact,
          raporAlignmentScore: alignment,
          totalRating,
          classification,
          triwulan: schedule.triwulan,
          jadwalBulan: schedule.jadwalBulan,
        };
      }
      return item;
    }));
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const { totalRating, classification } = classifyFromScores(
      editingItem.urgencyScore,
      editingItem.impactScore,
      editingItem.raporAlignmentScore
    );

    const updated = { ...editingItem, totalRating, classification };

    if (rkasItems.some(i => i.id === updated.id)) {
      setRkasItems(prev => prev.map(i => i.id === updated.id ? updated : i));
    } else {
      setRkasItems(prev => [updated, ...prev]);
    }

    setIsModalOpen(false);
    setEditingItem(null);
  };

  const filteredItems = rkasItems.filter(item => {
    if (filterClass === 'All') return true;
    return item.classification === filterClass;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
            <span>Form Perankingan & Klasifikasi Program RKAS</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Berikan penilaian (rating) urgensi, dampak mutu, dan kesesuaian rapor pendidikan untuk otomatis memisahkan program menjadi <strong className="text-rose-600">Prioritas</strong>, <strong className="text-indigo-600">Unggulan</strong>, dan <strong className="text-emerald-600">Pilihan</strong>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setRkasItems(prev => allocateRkasToPagu(prev, paguBosp))}
            className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-4 py-2.5 rounded-xl text-sm transition flex items-center space-x-2"
            title="Distribusikan ulang seluruh anggaran berdasarkan klasifikasi agar Sisa Pagu menjadi Rp 0"
          >
            <RefreshCw className="w-4 h-4 text-emerald-400" />
            <span>Salurkan 100% Pagu (Sisa Rp 0)</span>
          </button>
          <button
            onClick={() => {
              setEditingItem({
                id: `rkas-${Date.now()}`,
                kodeRekening: '5.1.02.02.01.0001',
                namaKegiatan: 'Kegiatan Baru Sekolah',
                standarSNP: 'Standar Proses',
                uraianBelanja: 'Uraian belanja kegiatan...',
                volume: 1,
                satuan: 'Paket',
                hargaSatuan: 5000000,
                totalAnggaran: 5000000,
                triwulan: 1,
                urgencyScore: 75,
                impactScore: 75,
                raporAlignmentScore: 75,
                totalRating: 75,
                classification: 'Unggulan',
              });
              setIsModalOpen(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2.5 rounded-xl text-sm transition shadow-md shadow-emerald-600/30 flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Program Baru</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
        {['All', 'Prioritas', 'Unggulan', 'Pilihan'].map((tab) => {
          const count = tab === 'All' ? rkasItems.length : rkasItems.filter(i => i.classification === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setFilterClass(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
                filterClass === tab
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{tab === 'All' ? 'Semua Program' : `Program ${tab}`}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                filterClass === tab ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Program Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredItems.map((item) => {
          const badgeColor = 
            item.classification === 'Prioritas' ? 'bg-rose-100 text-rose-700 border-rose-200' :
            item.classification === 'Unggulan' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
            'bg-emerald-100 text-emerald-700 border-emerald-200';

          return (
            <div key={item.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between transition hover:shadow-md">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                        {item.kodeRekening}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        item.sumberData === 'Rapor Pendidikan'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {item.sumberData || 'RAPBS/ARKAS'}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mt-1.5">{item.namaKegiatan}</h3>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${badgeColor}`}>
                    {item.classification}
                  </span>
                </div>

                <p className="text-xs text-slate-500 mb-4 line-clamp-2">
                  {item.uraianBelanja}
                </p>

                <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 block">Standar SNP</span>
                    <span className="font-semibold text-slate-700">{item.standarSNP}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Jadwal</span>
                    <span className="font-semibold text-slate-700">{item.jadwalBulan || `TW ${item.triwulan}`}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Total Anggaran</span>
                    <span className="font-bold text-emerald-700">Rp {item.totalAnggaran.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                {/* Interactive Sliders */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 font-medium">Urgensi Kebutuhan ({item.urgencyScore}/100)</span>
                    <input 
                      type="range" 
                      min="10" 
                      max="100" 
                      value={item.urgencyScore}
                      onChange={(e) => handleUpdateScore(item.id, parseInt(e.target.value) || 0, item.impactScore, item.raporAlignmentScore)}
                      className="w-1/2 accent-emerald-600 cursor-pointer"
                    />
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 font-medium">Dampak Mutu ({item.impactScore}/100)</span>
                    <input 
                      type="range" 
                      min="10" 
                      max="100" 
                      value={item.impactScore}
                      onChange={(e) => handleUpdateScore(item.id, item.urgencyScore, parseInt(e.target.value) || 0, item.raporAlignmentScore)}
                      className="w-1/2 accent-emerald-600 cursor-pointer"
                    />
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 font-medium">Kesesuaian Rapor ({item.raporAlignmentScore}/100)</span>
                    <input 
                      type="range" 
                      min="10" 
                      max="100" 
                      value={item.raporAlignmentScore}
                      onChange={(e) => handleUpdateScore(item.id, item.urgencyScore, item.impactScore, parseInt(e.target.value) || 0)}
                      className="w-1/2 accent-emerald-600 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-1.5 text-xs">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span className="font-bold text-slate-800">Skor Akhir: {item.totalRating}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => { setEditingItem(item); setIsModalOpen(true); }}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition"
                    title="Edit Program"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setRkasItems(prev => prev.filter(i => i.id !== item.id))}
                    className="p-2 hover:bg-rose-50 rounded-lg text-rose-600 transition"
                    title="Hapus Program"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {rkasItems.some(i => i.id === editingItem.id) ? 'Edit Program & Penilaian' : 'Tambah Program Baru'}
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Standar SNP</label>
                  <select
                    value={editingItem.standarSNP}
                    onChange={(e) => setEditingItem({ ...editingItem, standarSNP: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800"
                  >
                    {[
                      'Standar Isi',
                      'Standar Proses',
                      'Standar Kompetensi Lulusan',
                      'Standar Pendidik & Tenaga Kependidikan',
                      'Standar Sarana & Prasarana',
                      'Standar Pengelolaan',
                      'Standar Pembiayaan',
                      'Standar Penilaian'
                    ].map(std => (
                      <option key={std} value={std}>{std}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kode Rekening</label>
                  <input 
                    type="text"
                    value={editingItem.kodeRekening}
                    onChange={(e) => setEditingItem({ ...editingItem, kodeRekening: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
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
                  Simpan Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
