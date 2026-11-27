import React, { useState } from 'react';
import { SchoolProfile, RKASItem, ImportMetadata } from '../types';
import { FileText, Printer } from 'lucide-react';

interface ReportingViewProps {
  profile: SchoolProfile;
  rkasItems: RKASItem[];
  importMetadata?: ImportMetadata;
}

export const ReportingView: React.FC<ReportingViewProps> = ({
  profile,
  rkasItems,
  importMetadata,
}) => {
  const [activeReport, setActiveReport] = useState<'k7' | 'k8' | 'spj' | 'bast'>('k7');

  const totalAnggaran = rkasItems.reduce((acc, i) => acc + i.totalAnggaran, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <FileText className="w-6 h-6 text-emerald-600" />
            <span>Pelaporan Keuangan &amp; Pertanggungjawaban (SPJ)</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Cetak dan unduh laporan resmi Format K7, K8, Berita Acara Serah Terima (BAST), dan SPJ BOSP.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handlePrint}
            className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-4 py-2.5 rounded-xl text-sm transition shadow-sm flex items-center space-x-2"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl shadow-sm border border-slate-100 print:hidden">
        {[
          { id: 'k7', label: 'Format K7 (Buku Kas Umum)' },
          { id: 'k8', label: 'Format K8 (Buku Pembantu Bank)' },
          { id: 'spj', label: 'SPJ BOSP (Ringkasan Belanja)' },
          { id: 'bast', label: 'Berita Acara Serah Terima (BAST)' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveReport(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeReport === tab.id
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Printable Report Preview Container */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 max-w-4xl mx-auto text-slate-800 space-y-6 print:shadow-none print:border-0 print:rounded-none print:p-0">
        
        {/* Document Header */}
        <div className="text-center border-b border-slate-200 pb-6">
          <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Pemerintah Republik Indonesia • Kementerian Pendidikan Dasar dan Menengah</p>
          <h3 className="text-xl font-extrabold text-slate-900 mt-1 uppercase">
            {activeReport === 'k7' && 'BUKU KAS UMUM (FORMAT K7)'}
            {activeReport === 'k8' && 'BUKU PEMBANTU BANK (FORMAT K8)'}
            {activeReport === 'spj' && 'SURAT PERTANGGUNGJAWABAN (SPJ) BOSP'}
            {activeReport === 'bast' && 'BERITA ACARA SERAH TERIMA (BAST) PEKERJAAN'}
          </h3>
          <p className="text-sm font-semibold text-emerald-700 mt-1">{profile.namaSekolah}</p>
          <p className="text-xs text-slate-500">NPSN: {profile.npsn} • Tahun Anggaran 2026</p>
          {importMetadata && (
            <p className="text-[11px] text-slate-400 mt-1">
              Sumber Data: {importMetadata.arkasFileName} &amp; {importMetadata.raportFileName}
            </p>
          )}
        </div>

        {/* Report Content */}
        {activeReport === 'k7' && (
          <div className="space-y-4 text-xs">
            <div className="flex justify-between font-semibold text-slate-700 border-b pb-2">
              <span>Pagu BOSP Diterima: Rp {profile.paguBosp.toLocaleString('id-ID')}</span>
              <span>Total Pengeluaran: Rp {totalAnggaran.toLocaleString('id-ID')}</span>
            </div>

            <table className="w-full text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold">
                  <th className="border border-slate-200 p-2.5">No</th>
                  <th className="border border-slate-200 p-2.5">Kode Rekening</th>
                  <th className="border border-slate-200 p-2.5">Uraian Kegiatan</th>
                  <th className="border border-slate-200 p-2.5">Sumber Data</th>
                  <th className="border border-slate-200 p-2.5">Klasifikasi</th>
                  <th className="border border-slate-200 p-2.5 text-right">Jumlah (Rp)</th>
                </tr>
              </thead>
              <tbody>
                {rkasItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="border border-slate-200 p-2.5 text-center">{idx + 1}</td>
                    <td className="border border-slate-200 p-2.5 font-mono">{item.kodeRekening}</td>
                    <td className="border border-slate-200 p-2.5">{item.namaKegiatan}</td>
                    <td className="border border-slate-200 p-2.5 text-slate-600">{item.sumberData || 'RAPBS/ARKAS'}</td>
                    <td className="border border-slate-200 p-2.5 font-medium">{item.classification}</td>
                    <td className="border border-slate-200 p-2.5 text-right font-bold">Rp {item.totalAnggaran.toLocaleString('id-ID')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeReport === 'spj' && (
          <div className="space-y-4 text-xs leading-relaxed">
            <p>
              Pada hari ini, tanggal penutupan triwulan tahun anggaran 2026, bertempat di {profile.kabupaten}, 
              Bendahara dan Kepala Sekolah <strong>{profile.namaSekolah}</strong> telah menyusun laporan pertanggungjawaban 
              penggunaan Dana Bantuan Operasional Satuan Pendidikan (BOSP) dengan rincian sebagai berikut:
            </p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between">
                <span>Total Pagu BOSP Tersedia:</span>
                <span className="font-bold">Rp {profile.paguBosp.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Realisasi Belanja (Program Prioritas, Unggulan, Pilihan):</span>
                <span className="font-bold">Rp {totalAnggaran.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-emerald-700 font-bold">
                <span>Sisa Kas / Saldo Bank:</span>
                <span>Rp {(profile.paguBosp - totalAnggaran).toLocaleString('id-ID')}</span>
              </div>
            </div>
            <p>
              Segala bukti pengeluaran dan SPJ telah diverifikasi keabsahannya sesuai peraturan perundang-undangan yang berlaku.
            </p>
          </div>
        )}

        {activeReport === 'bast' && (
          <div className="space-y-4 text-xs leading-relaxed">
            <p>
              Berita Acara Serah Terima (BAST) ini menyatakan bahwa seluruh pengadaan barang dan jasa pada RKAS 
              <strong> {profile.namaSekolah}</strong> Tahun 2026 telah diterima dengan baik, lengkap, dan sesuai spesifikasi.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="border border-slate-200 p-4 rounded-xl">
                <span className="font-bold block text-slate-800 mb-1">PIHAK KEDUA (Penyedia / Toko)</span>
                <p className="text-slate-500">Mitra Penyedia Barang & Jasa Resmi</p>
                <div className="mt-12 border-b border-slate-400"></div>
                <span className="text-[11px] text-slate-400 mt-1 block">Tanda Tangan & Stempel</span>
              </div>
              <div className="border border-slate-200 p-4 rounded-xl">
                <span className="font-bold block text-slate-800 mb-1">PIHAK PERTAMA (Kepala Sekolah)</span>
                <p className="text-slate-500">{profile.kepalaSekolah}</p>
                <div className="mt-12 border-b border-slate-400"></div>
                <span className="text-[11px] text-slate-400 mt-1 block">NIP. {profile.nipKepalaSekolah}</span>
              </div>
            </div>
          </div>
        )}

        {activeReport === 'k8' && (
          <div className="space-y-4 text-xs">
            <p className="font-semibold text-slate-700">Catatan Rekening Bank Penampung Dana BOSP:</p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between"><span>Nama Bank:</span><span className="font-semibold">Bank Rakyat Indonesia (BRI) / BPD</span></div>
              <div className="flex justify-between"><span>Nomor Rekening:</span><span className="font-semibold">0123-01-098234-50-2</span></div>
              <div className="flex justify-between"><span>Saldo Awal Tahun:</span><span className="font-semibold">Rp 0</span></div>
              <div className="flex justify-between"><span>Total Pendapatan BOSP:</span><span className="font-semibold">Rp {profile.paguBosp.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between"><span>Total Penarikan / Belanja:</span><span className="font-semibold">Rp {totalAnggaran.toLocaleString('id-ID')}</span></div>
            </div>
          </div>
        )}

        {/* Signatures: Kepala Sekolah (Mengetahui) left, Bendahara (with date) right, Komite Sekolah center below */}
        <div className="pt-10 space-y-8 text-xs">
          <div className="grid grid-cols-2 text-center gap-6">
            <div>
              <p>Mengetahui,</p>
              <p className="font-bold">Kepala Sekolah</p>
              <div className="h-16"></div>
              <p className="font-bold underline">{profile.kepalaSekolah}</p>
              <p className="text-[11px] text-slate-500">NIP. {profile.nipKepalaSekolah}</p>
            </div>
            <div>
              <p>{profile.kecamatan || profile.kabupaten}, {profile.tanggalLaporan || '26 November 2026'}</p>
              <p className="font-bold">Bendahara Sekolah</p>
              <div className="h-16"></div>
              <p className="font-bold underline">{profile.bendahara}</p>
              {profile.nipBendahara && (
                <p className="text-[11px] text-slate-500">NIP. {profile.nipBendahara}</p>
              )}
            </div>
          </div>

          <div className="text-center">
            <p>Menyetujui,</p>
            <p className="font-bold">Ketua Komite Sekolah</p>
            <div className="h-16"></div>
            <p className="font-bold underline">{profile.komiteSekolah || 'Ketua Komite Sekolah'}</p>
          </div>
        </div>

      </div>

    </div>
  );
};
