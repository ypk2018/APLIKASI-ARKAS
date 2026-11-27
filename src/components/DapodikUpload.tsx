import React, { useState, useEffect } from 'react';
import { SchoolProfile, RKASItem, ImportMetadata } from '../types';
import {
  CheckCircle2,
  FileText,
  Database,
  Building2,
  FileSpreadsheet,
  Sparkles,
  BookOpen,
  ArrowRight,
  Calculator,
  Calendar,
} from 'lucide-react';
import { parseUploadedDocuments } from '../utils/fileParser';
import { allocateRkasToPagu } from '../utils/rkasAllocator';

interface DapodikUploadProps {
  profile: SchoolProfile;
  setProfile: React.Dispatch<React.SetStateAction<SchoolProfile>>;
  rkasItems: RKASItem[];
  setRkasItems: React.Dispatch<React.SetStateAction<RKASItem[]>>;
  importMetadata: ImportMetadata;
  setImportMetadata: React.Dispatch<React.SetStateAction<ImportMetadata>>;
  isSynced: boolean;
  setIsSynced: (synced: boolean) => void;
  setActiveTab: (tab: string) => void;
}

export const DapodikUpload: React.FC<DapodikUploadProps> = ({
  profile,
  setProfile,
  rkasItems,
  setRkasItems,
  importMetadata,
  setImportMetadata,
  isSynced,
  setIsSynced,
  setActiveTab,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  const [arkasFileObj, setArkasFileObj] = useState<File | null>(null);
  const [raportFileObj, setRaportFileObj] = useState<File | null>(null);
  
  const [arkasFileName, setArkasFileName] = useState<string>(importMetadata.arkasFileName);
  const [raportFileName, setRaportFileName] = useState<string>(importMetadata.raportFileName);
  
  const [formData, setFormData] = useState<SchoolProfile>(profile);

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  const satuanBosp = formData.satuanBospPerSiswa ?? 1200000;

  const applyPaguAndAllocate = (nextProfile: SchoolProfile) => {
    setFormData(nextProfile);
    setProfile(nextProfile);
    setRkasItems(prev => allocateRkasToPagu(prev, nextProfile.paguBosp));
  };

  const handleStudentCountChange = (newSiswa: number) => {
    const safeSiswa = Math.max(0, newSiswa);
    const nextPagu = safeSiswa * satuanBosp;
    applyPaguAndAllocate({
      ...formData,
      jumlahSiswa: safeSiswa,
      satuanBospPerSiswa: satuanBosp,
      paguBosp: nextPagu,
    });
  };

  const handleSatuanChange = (newSatuan: number) => {
    const safeSatuan = Math.max(0, newSatuan);
    const nextPagu = formData.jumlahSiswa * safeSatuan;
    applyPaguAndAllocate({
      ...formData,
      satuanBospPerSiswa: safeSatuan,
      paguBosp: nextPagu,
    });
  };

  const handleManualPaguChange = (newPagu: number) => {
    const safePagu = Math.max(0, newPagu);
    applyPaguAndAllocate({
      ...formData,
      paguBosp: safePagu,
    });
  };

  const handleProcessDocuments = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setSuccessMessage('');

    try {
      const { profile: newProfile, rkasItems: newItems, metadata } = await parseUploadedDocuments(
        arkasFileObj,
        raportFileObj,
        formData,
        arkasFileName,
        raportFileName
      );

      setProfile(newProfile);
      setFormData(newProfile);
      setRkasItems(newItems);
      setImportMetadata(metadata);
      setIsSynced(true);
      setIsProcessing(false);
      setSuccessMessage(
        `Berhasil memproses RAPBS/ARKAS ("${metadata.arkasFileName}", ${metadata.arkasItemCount} item) dan Rapor Pendidikan ("${metadata.raportFileName}", ${metadata.raportItemCount} item). Total Pagu Rp ${newProfile.paguBosp.toLocaleString('id-ID')} otomatis teralokasi ke Penyusunan RKAS, Perankingan Program, dan Pelaporan & SPJ!`
      );
    } catch (err: unknown) {
      setIsProcessing(false);
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan sistem';
      alert('Terjadi kesalahan saat memproses dokumen: ' + message);
    }
  };

  const handleArkasUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setArkasFileObj(file);
      setArkasFileName(file.name);
    }
  };

  const handleRaportUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRaportFileObj(file);
      setRaportFileName(file.name);
    }
  };

  const prioritasBudget = rkasItems
    .filter(i => i.classification === 'Prioritas')
    .reduce((acc, i) => acc + i.totalAnggaran, 0);
  const unggulanBudget = rkasItems
    .filter(i => i.classification === 'Unggulan')
    .reduce((acc, i) => acc + i.totalAnggaran, 0);
  const pilihanBudget = rkasItems
    .filter(i => i.classification === 'Pilihan')
    .reduce((acc, i) => acc + i.totalAnggaran, 0);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Database className="w-6 h-6 text-emerald-600" />
            <span>Input & Import Data: Dokumen RAPBS/ARKAS & Rapor Pendidikan</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Upload dokumen RAPBS/ARKAS dan Rapor Pendidikan (PDF, Excel, Word, dll) dan atur jumlah siswa penerima BOS Reguler tingkat SMP. Total Pagu akan otomatis terhitung dan teralokasi ke Penyusunan RKAS Kemendikdasmen.
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3 text-emerald-900">
          <div className="flex items-start space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{successMessage}</p>
          </div>
          <div className="flex flex-wrap gap-2 pl-8">
            <button
              type="button"
              onClick={() => setActiveTab('rkas')}
              className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition"
            >
              <span>Buka Penyusunan RKAS</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('rating')}
              className="inline-flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition"
            >
              <span>Lihat Perankingan Program</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reporting')}
              className="inline-flex items-center space-x-1.5 bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold px-3.5 py-2 rounded-lg transition"
            >
              <span>Buka Pelaporan & SPJ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleProcessDocuments} className="space-y-6">
        
        {/* Dual Upload Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* ARKAS Upload Box */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base mb-2 flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <span>1. Upload Dokumen RAPBS / ARKAS (PDF / Excel / Word / dll)</span>
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                Upload rincian kertas kerja / RAPBS / anggaran dari aplikasi ARKAS sekolah dalam berbagai format dokumen.
              </p>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    setArkasFileObj(file);
                    setArkasFileName(file.name);
                  }
                }}
                className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-6 text-center bg-slate-50/55 transition"
              >
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-700 truncate">{arkasFileName}</p>
                <p className="text-xs text-slate-400 mt-1">Mendukung PDF, Excel (.xlsx/.xls), Word (.doc/.docx), CSV, TXT, dll</p>
                
                <input 
                  type="file" 
                  className="hidden" 
                  id="arkas-upload" 
                  onChange={handleArkasUpload}
                />
                <label 
                  htmlFor="arkas-upload"
                  className="mt-4 inline-block bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-xl cursor-pointer transition shadow-sm"
                >
                  Pilih File RAPBS / ARKAS
                </label>
              </div>
            </div>
          </div>

          {/* Rapor Pendidikan Upload Box */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base mb-2 flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <span>2. Upload Dokumen Rapor Pendidikan (PDF / Excel / Word / dll)</span>
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                Upload hasil unduhan Rapor Pendidikan sekolah untuk penjenjangan prioritas mutu & rekomendasi PBD.
              </p>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    setRaportFileObj(file);
                    setRaportFileName(file.name);
                  }
                }}
                className="border-2 border-dashed border-slate-200 hover:border-emerald-400 rounded-2xl p-6 text-center bg-slate-50/55 transition"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                  <FileSpreadsheet className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-700 truncate">{raportFileName}</p>
                <p className="text-xs text-slate-400 mt-1">Mendukung PDF, Excel (.xlsx/.xls), Word (.doc/.docx), CSV, TXT, dll</p>
                
                <input 
                  type="file" 
                  className="hidden" 
                  id="raport-upload" 
                  onChange={handleRaportUpload}
                />
                <label 
                  htmlFor="raport-upload"
                  className="mt-4 inline-block bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2 rounded-xl cursor-pointer transition shadow-sm"
                >
                  Pilih File Rapor Pendidikan
                </label>
              </div>
            </div>
          </div>

        </div>

        {/* Profile & Automatic BOS Reguler SMP Calculation */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              <span>Preview Data & Perhitungan Otomatis Pagu BOS Reguler SMP</span>
            </h3>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-md font-medium self-start sm:self-auto">
              {isSynced ? 'Tersinkron Otomatis ke RKAS' : 'Siap Import'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">NPSN</label>
              <input 
                type="text"
                value={formData.npsn}
                onChange={(e) => {
                  const next = { ...formData, npsn: e.target.value };
                  setFormData(next);
                  setProfile(next);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah</label>
              <input 
                type="text"
                value={formData.namaSekolah}
                onChange={(e) => {
                  const next = { ...formData, namaSekolah: e.target.value };
                  setFormData(next);
                  setProfile(next);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
          </div>

          {/* BOS Reguler SMP Formula Bar */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-emerald-900">
                <Calculator className="w-4 h-4 text-emerald-600" />
                <span>Kalkulasi Otomatis Pagu BOS Reguler Tingkat SMP (Kemendikdasmen)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSatuanChange(1100000)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold border transition ${
                    satuanBosp === 1100000
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  Standar Nasional SMP: Rp 1.100.000/siswa
                </button>
                <button
                  type="button"
                  onClick={() => handleSatuanChange(1200000)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold border transition ${
                    satuanBosp === 1200000
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  Kab. Jayapura / Papua SMP: Rp 1.200.000/siswa
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jumlah Siswa Penerima BOS
                </label>
                <input 
                  type="number"
                  min={0}
                  value={formData.jumlahSiswa}
                  onChange={(e) => handleStudentCountChange(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Ubah angka siswa untuk hitung Pagu otomatis
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Satuan BOS Reguler SMP / Siswa (Rp)
                </label>
                <input 
                  type="number"
                  min={0}
                  step={10000}
                  value={satuanBosp}
                  onChange={(e) => handleSatuanChange(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Disesuaikan per siswa penerima BOS SMP
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-emerald-900 mb-1">
                  Total Pagu BOSP Otomatis (Rp)
                </label>
                <input 
                  type="number"
                  min={0}
                  value={formData.paguBosp}
                  onChange={(e) => handleManualPaguChange(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-emerald-600 text-white border border-emerald-700 font-extrabold rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-[11px] text-emerald-800 font-semibold mt-1 block">
                  {formData.jumlahSiswa} siswa × Rp {satuanBosp.toLocaleString('id-ID')} = Rp {formData.paguBosp.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Rombel</label>
              <input 
                type="number"
                value={formData.jumlahRombel}
                onChange={(e) => {
                  const next = { ...formData, jumlahRombel: parseInt(e.target.value, 10) || 0 };
                  setFormData(next);
                  setProfile(next);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Guru &amp; Tendik</label>
              <input 
                type="number"
                value={formData.jumlahGuru}
                onChange={(e) => {
                  const next = { ...formData, jumlahGuru: parseInt(e.target.value, 10) || 0 };
                  setFormData(next);
                  setProfile(next);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kecamatan / Tempat TTD</label>
              <input 
                type="text"
                value={formData.kecamatan}
                onChange={(e) => {
                  const next = { ...formData, kecamatan: e.target.value };
                  setFormData(next);
                  setProfile(next);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pelaporan &amp; SPJ</label>
              <input 
                type="text"
                value={formData.tanggalLaporan || ''}
                placeholder="26 November 2026"
                onChange={(e) => {
                  const next = { ...formData, tanggalLaporan: e.target.value };
                  setFormData(next);
                  setProfile(next);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
          </div>

          {/* Data Pejabat Penandatangan (Kepala Sekolah, Bendahara, Komite) */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Data Penandatangan Resmi (Kepala Sekolah, Bendahara &amp; Komite Sekolah)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kepala Sekolah (Mengetahui)</label>
                <input 
                  type="text"
                  value={formData.kepalaSekolah}
                  onChange={(e) => {
                    const next = { ...formData, kepalaSekolah: e.target.value };
                    setFormData(next);
                    setProfile(next);
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">NIP Kepala Sekolah</label>
                <input 
                  type="text"
                  value={formData.nipKepalaSekolah}
                  onChange={(e) => {
                    const next = { ...formData, nipKepalaSekolah: e.target.value };
                    setFormData(next);
                    setProfile(next);
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ketua Komite Sekolah (Menyetujui)</label>
                <input 
                  type="text"
                  value={formData.komiteSekolah || ''}
                  onChange={(e) => {
                    const next = { ...formData, komiteSekolah: e.target.value };
                    setFormData(next);
                    setProfile(next);
                  }}
                  placeholder="Nama Ketua Komite Sekolah"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bendahara Sekolah / BOSP</label>
                <input 
                  type="text"
                  value={formData.bendahara}
                  onChange={(e) => {
                    const next = { ...formData, bendahara: e.target.value };
                    setFormData(next);
                    setProfile(next);
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">NIP Bendahara</label>
                <input 
                  type="text"
                  value={formData.nipBendahara || ''}
                  onChange={(e) => {
                    const next = { ...formData, nipBendahara: e.target.value };
                    setFormData(next);
                    setProfile(next);
                  }}
                  placeholder="NIP Bendahara"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kabupaten / Kota</label>
                <input 
                  type="text"
                  value={formData.kabupaten}
                  onChange={(e) => {
                    const next = { ...formData, kabupaten: e.target.value };
                    setFormData(next);
                    setProfile(next);
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Live Preview of Auto-Allocated RKAS by Classification & Schedule */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Preview Alokasi Pagu 100% Tersalur ke Penyusunan RKAS</span>
              </h4>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                Total Tersalur: Rp {(prioritasBudget + unggulanBudget + pilihanBudget).toLocaleString('id-ID')} • Sisa Saldo: Rp {(formData.paguBosp - (prioritasBudget + unggulanBudget + pilihanBudget)).toLocaleString('id-ID')}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3.5">
                <div className="flex justify-between items-center font-bold text-rose-800">
                  <span>Program Prioritas (50%)</span>
                  <span>Rp {prioritasBudget.toLocaleString('id-ID')}</span>
                </div>
                <p className="text-[11px] text-rose-700 mt-1">
                  Jadwal: Triwulan I–IV (Operasional Wajib, Listrik, Internet, Pemeliharaan &amp; Asesmen)
                </p>
              </div>
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3.5">
                <div className="flex justify-between items-center font-bold text-indigo-800">
                  <span>Program Unggulan (35%)</span>
                  <span>Rp {unggulanBudget.toLocaleString('id-ID')}</span>
                </div>
                <p className="text-[11px] text-indigo-700 mt-1">
                  Jadwal: TW I–IV (Field Trip Edukasi, Program Literasi, Program Numerasi &amp; Guru)
                </p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3.5">
                <div className="flex justify-between items-center font-bold text-emerald-800">
                  <span>Program Pilihan (15%)</span>
                  <span>Rp {pilihanBudget.toLocaleString('id-ID')}</span>
                </div>
                <p className="text-[11px] text-emerald-700 mt-1">
                  Jadwal: Triwulan III–IV (Ekstrakurikuler Kesenian, Pramuka, Olahraga &amp; Klub Prestasi)
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isProcessing}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-6 py-3 rounded-xl text-sm transition shadow-lg shadow-emerald-600/30 flex items-center space-x-2 disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? 'Memproses & Menyimpan Data...' : 'Import & Perbarui Seluruh Data & Simpan'}</span>
            </button>
          </div>
        </div>

      </form>

    </div>
  );
};
