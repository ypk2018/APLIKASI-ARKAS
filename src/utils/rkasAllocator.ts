import { RKASItem, ProgramClassification } from '../types';

export function inferKodeProgramArkas(standarSNP: RKASItem['standarSNP'], namaKegiatan: string): string {
  const lower = namaKegiatan.toLowerCase();
  if (lower.includes('listrik') || lower.includes('internet') || lower.includes('daya dan jasa')) return '06.07.01';
  if (lower.includes('rapat') || lower.includes('administrasi') || lower.includes('tamu')) return '06.05.06';
  if (lower.includes('babat') || lower.includes('pemeliharaan') || lower.includes('prasarana') || lower.includes('ruang')) return '05.08.01';
  if (lower.includes('buku') || lower.includes('literasi')) return '02.02.01';
  if (lower.includes('guru') || lower.includes('pmm') || lower.includes('numerasi') || lower.includes('workshop')) return '04.06.01';
  if (lower.includes('asesmen') || lower.includes('ujian')) return '08.04.01';
  if (lower.includes('ekstrakurikuler') || lower.includes('karakter') || lower.includes('kesenian')) return '03.03.01';

  switch (standarSNP) {
    case 'Standar Isi': return '01.01.01';
    case 'Standar Proses': return '02.03.01';
    case 'Standar Kompetensi Lulusan': return '03.03.01';
    case 'Standar Pendidik & Tenaga Kependidikan': return '04.06.01';
    case 'Standar Sarana & Prasarana': return '05.08.01';
    case 'Standar Pengelolaan': return '06.05.01';
    case 'Standar Pembiayaan': return '07.12.01';
    case 'Standar Penilaian': return '08.04.01';
    default: return '06.05.01';
  }
}

export function getScheduleForClassification(
  classification: ProgramClassification,
  namaKegiatan: string,
  indexInTier: number
): { triwulan: 1 | 2 | 3 | 4; jadwalBulan: string } {
  const lower = namaKegiatan.toLowerCase();

  if (lower.includes('listrik') || lower.includes('internet') || lower.includes('daya') || lower.includes('babat')) {
    return { triwulan: 1, jadwalBulan: 'Januari - Desember (Rutin Bulanan)' };
  }

  if (classification === 'Prioritas') {
    const schedules: Array<{ triwulan: 1 | 2 | 3 | 4; jadwalBulan: string }> = [
      { triwulan: 1, jadwalBulan: 'Januari - Maret (TW I)' },
      { triwulan: 1, jadwalBulan: 'Januari - Juni (TW I - II)' },
      { triwulan: 2, jadwalBulan: 'April - Juni (TW II)' },
    ];
    return schedules[indexInTier % schedules.length];
  }

  if (classification === 'Unggulan') {
    const schedules: Array<{ triwulan: 1 | 2 | 3 | 4; jadwalBulan: string }> = [
      { triwulan: 2, jadwalBulan: 'April - Juni (TW II)' },
      { triwulan: 3, jadwalBulan: 'Juli - September (TW III)' },
    ];
    return schedules[indexInTier % schedules.length];
  }

  // Pilihan
  const schedules: Array<{ triwulan: 1 | 2 | 3 | 4; jadwalBulan: string }> = [
    { triwulan: 3, jadwalBulan: 'Juli - September (TW III)' },
    { triwulan: 4, jadwalBulan: 'Oktober - Desember (TW IV)' },
  ];
  return schedules[indexInTier % schedules.length];
}

export function allocateRkasToPagu(items: RKASItem[], paguBosp: number): RKASItem[] {
  if (items.length === 0 || paguBosp <= 0) return items;

  const baseShares: Record<ProgramClassification, number> = {
    Prioritas: 0.60,
    Unggulan: 0.25,
    Pilihan: 0.15,
  };

  const groups: Record<ProgramClassification, RKASItem[]> = {
    Prioritas: items.filter(i => i.classification === 'Prioritas'),
    Unggulan: items.filter(i => i.classification === 'Unggulan'),
    Pilihan: items.filter(i => i.classification === 'Pilihan'),
  };

  const activeShareSum = (['Prioritas', 'Unggulan', 'Pilihan'] as ProgramClassification[])
    .filter(cls => groups[cls].length > 0)
    .reduce((sum, cls) => sum + baseShares[cls], 0);

  if (activeShareSum === 0) return items;

  // Target 98% - 100% absorption of Pagu BOSP without exceeding Pagu
  const allocatablePagu = Math.floor(paguBosp / 1000) * 1000;

  const updatedMap = new Map<string, RKASItem>();

  (['Prioritas', 'Unggulan', 'Pilihan'] as ProgramClassification[]).forEach((cls) => {
    const tierItems = groups[cls];
    if (tierItems.length === 0) return;

    const tierRatio = baseShares[cls] / activeShareSum;
    const tierBudget = Math.floor((allocatablePagu * tierRatio) / 1000) * 1000;

    // Weight by totalRating squared or rating to give priority items appropriate proportions
    const totalWeight = tierItems.reduce((sum, item) => sum + Math.max(10, item.totalRating), 0);

    let remainingTierBudget = tierBudget;

    tierItems.forEach((item, idx) => {
      const weight = Math.max(10, item.totalRating) / totalWeight;
      const isLast = idx === tierItems.length - 1;
      const rawTarget = isLast ? remainingTierBudget : Math.round((tierBudget * weight) / 1000) * 1000;
      const safeVolume = Math.max(1, item.volume || 1);

      // Compute clean hargaSatuan so volume * hargaSatuan <= rawTarget and aligns nicely
      let hargaSatuan = Math.max(1000, Math.floor(rawTarget / safeVolume / 1000) * 1000);
      let totalAnggaran = safeVolume * hargaSatuan;

      // If safeVolume is 1, match rawTarget exactly (rounded to 1000)
      if (safeVolume === 1) {
        hargaSatuan = Math.max(1000, rawTarget);
        totalAnggaran = hargaSatuan;
      }

      remainingTierBudget = Math.max(0, remainingTierBudget - totalAnggaran);

      const schedule = getScheduleForClassification(cls, item.namaKegiatan, idx);
      const kodeProgramArkas = item.kodeProgramArkas || inferKodeProgramArkas(item.standarSNP, item.namaKegiatan);

      updatedMap.set(item.id, {
        ...item,
        kodeProgramArkas,
        volume: safeVolume,
        hargaSatuan,
        totalAnggaran,
        triwulan: schedule.triwulan,
        jadwalBulan: schedule.jadwalBulan,
      });
    });
  });

  return items.map(item => updatedMap.get(item.id) || item);
}
