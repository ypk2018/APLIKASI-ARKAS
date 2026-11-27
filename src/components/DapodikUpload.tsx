import React, { useState } from 'react';
import { SchoolProfile, RKASItem } from '../types';
import { Upload, CheckCircle2, RefreshCw, FileText, Database, ShieldCheck, Building2, FileSpreadsheet, Sparkles, BookOpen } from 'lucide-react';
import { parseUploadedDocuments } from '../utils/fileParser';

interface DapodikUploadProps {
  profile: SchoolProfile;
  setProfile: React.Dispatch<React.SetStateAction<SchoolProfile>>;
  setRkasItems: React.Dispatch<React.SetStateAction<RKASItem[]>>;
  isSynced: boolean;
  setIsSynced: (synced: boolean) => void;
}

export const DapodikUpload: React.FC<DapodikUploadProps> = ({
  profile,
  setProfile,
  setRkasItems,
  isSynced,
  setIsSynced,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  const [arkasFileObj, setArkasFileObj] = useState<File | null>(null);
  const [raportFileObj, setRaportFileObj] = useState<File | null>(null);
  
  const [arkasFileName, setArkasFileName] = useState<string>('RKAS_Rincian_Kertas_Kerja_SMPN7_Sentani.pdf');
  const [raportFileName, setRaportFileName] = useState<string>('Rapor_Pendidikan_SMPN7_Sentani.xlsx');
  
  const [formData, setFormData] = useState<SchoolProfile>(profile);

  const handleProcessDocuments = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setSuccessMessage('');

    try {
      const { profile: newProfile, rkasItems: newItems } = await parseUploadedDocuments(
        arkasFileObj,
        raportFileObj,
        formData
      );

      setProfile(newProfile);
      setFormData(newProfile);
      setRkasItems(newItems);
      setIsSynced(true);
      setIsProcessing(false);
      setSuccessMessage(`Berhasil mengimport Dokumen ARKAS ("${arkasFileName}") dan Dokumen Rapor Pendidikan ("${raportFileName}"). Semua data profil sekolah, pagu BOSP, indikator Rapor Pendidikan, dan perankingan program telah berubah otomatis!`);
    } catch (err: any) {
      setIsProcessing(false);
      alert('Terjadi kesalahan saat memproses dokumen: ' + (err.message || 'Error'));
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

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Database className="w-6 h-6 text-emerald-600" />
            <span>Input & Import Data: Dokumen ARKAS & Rapor Pendidikan</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Upload dokumen ARKAS dan Rapor Pendidikan dalam format PDF, Excel, Word, atau format dokumen lainnya untuk memperbarui seluruh data profil, anggaran, dan indikator mutu sekolah secara otomatis.
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center space-x-3 text-emerald-800">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <p className="text-sm font-medium">{successMessage}</p>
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
                <span>1. Upload Dokumen ARKAS (PDF / Excel / Word / dll)</span>
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                Upload rincian kertas kerja / anggaran dari aplikasi ARKAS sekolah dalam berbagai format dokumen.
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
                  Pilih File ARKAS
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
                Upload hasil unduhan Rapor Pendidikan sekolah untuk penjenjangan prioritas mutu.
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

        {/* Profile Configuration */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              <span>Preview Data Hasil Import Sekolah</span>
            </h3>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-md font-medium">
              {isSynced ? 'Data Berubah & Terimport' : 'Siap Import'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">NPSN</label>
              <input 
                type="text"
                value={formData.npsn}
                onChange={(e) => setFormData({ ...formData, npsn: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah</label>
              <input 
                type="text"
                value={formData.namaSekolah}
                onChange={(e) => setFormData({ ...formData, namaSekolah: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Siswa</label>
              <input 
                type="number"
                value={formData.jumlahSiswa}
                onChange={(e) => {
                  const siswa = parseInt(e.target.value) || 0;
                  setFormData({ 
                    ...formData, 
                    jumlahSiswa: siswa,
                    paguBosp: siswa * 1200000 
                  });
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Rombel</label>
              <input 
                type="number"
                value={formData.jumlahRombel}
                onChange={(e) => setFormData({ ...formData, jumlahRombel: parseInt(e.target.value) || 0 })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Guru & Tendik</label>
              <input 
                type="number"
                value={formData.jumlahGuru}
                onChange={(e) => setFormData({ ...formData, jumlahGuru: parseInt(e.target.value) || 0 })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kepala Sekolah</label>
              <input 
                type="text"
                value={formData.kepalaSekolah}
                onChange={(e) => setFormData({ ...formData, kepalaSekolah: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">NIP Kepala Sekolah</label>
              <input 
                type="text"
                value={formData.nipKepalaSekolah}
                onChange={(e) => setFormData({ ...formData, nipKepalaSekolah: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Pagu BOSP (Rp)</label>
              <input 
                type="number"
                value={formData.paguBosp}
                onChange={(e) => setFormData({ ...formData, paguBosp: parseInt(e.target.value) || 0 })}
                className="w-full bg-emerald-50 border border-emerald-200 font-bold rounded-xl px-3.5 py-2 text-sm text-emerald-900"
              />
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <button
              type="submit"
              disabled={isProcessing}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-6 py-3 rounded-xl text-sm transition shadow-lg shadow-emerald-600/30 flex items-center space-x-2 disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? 'Memproses Import Data...' : 'Import & Perbarui Seluruh Data Aplikasi'}</span>
            </button>
          </div>
        </div>

      </form>

    </div>
  );
};
