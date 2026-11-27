export interface SchoolProfile {
  npsn: string;
  namaSekolah: string;
  bentukPendidikan: string;
  statusSekolah: 'Negeri' | 'Swasta';
  alamat: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  kepalaSekolah: string;
  nipKepalaSekolah: string;
  bendahara: string;
  nipBendahara: string;
  komiteSekolah: string;
  tanggalLaporan?: string;
  jumlahSiswa: number;
  jumlahRombel: number;
  jumlahGuru: number;
  satuanBospPerSiswa?: number; // e.g. 1200000 for SMP BOS Reguler
  paguBosp: number; // jumlahSiswa * satuanBospPerSiswa
  raporPendidikan: {
    literasi: number; // score 1-100
    numerasi: number;
    karakter: number;
    iklimKeamanan: number;
    iklimInklusifitas: number;
  };
}

export type ProgramClassification = 'Prioritas' | 'Unggulan' | 'Pilihan';

export interface RKASItem {
  id: string;
  kodeProgramArkas?: string; // e.g. "05.08.01"
  kodeRekening: string; // e.g. "5.1.02.01.01.0024"
  namaKegiatan: string;
  standarSNP: 
    | 'Standar Isi'
    | 'Standar Proses'
    | 'Standar Kompetensi Lulusan'
    | 'Standar Pendidik & Tenaga Kependidikan'
    | 'Standar Sarana & Prasarana'
    | 'Standar Pengelolaan'
    | 'Standar Pembiayaan'
    | 'Standar Penilaian';
  uraianBelanja: string;
  volume: number;
  satuan: string; // e.g. "Paket", "Bulan", "Orang", "Buah"
  hargaSatuan: number;
  totalAnggaran: number; // volume * hargaSatuan
  triwulan: 1 | 2 | 3 | 4;
  jadwalBulan?: string; // e.g. "Januari - Desember"
  
  // Rating & Classification fields
  urgencyScore: number; // 1 - 100
  impactScore: number; // 1 - 100
  raporAlignmentScore: number; // 1 - 100
  totalRating: number; // average or weighted
  classification: ProgramClassification;
  sumberData?: 'RAPBS/ARKAS' | 'Rapor Pendidikan' | 'ARKAS & Rapor' | 'Manual';
  indikatorRapor?: string;
  notes?: string;
}

export interface ImportMetadata {
  arkasFileName: string;
  raportFileName: string;
  importedAt?: string;
  arkasItemCount: number;
  raportItemCount: number;
}

export interface DapodikUploadState {
  isSynced: boolean;
  fileName?: string;
  lastSyncedAt?: string;
  profile: SchoolProfile;
  rawStats: {
    totalSiswa: number;
    totalGuru: number;
    totalRombel: number;
    totalSarpras: number;
  };
}
