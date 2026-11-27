import { RKASItem, ProgramClassification } from '../types';

export function classifyFromScores(urgency: number, impact: number, alignment: number): {
  totalRating: number;
  classification: ProgramClassification;
} {
  const totalRating = Number(((urgency * 0.4) + (impact * 0.4) + (alignment * 0.2)).toFixed(1));
  let classification: ProgramClassification = 'Pilihan';
  if (totalRating >= 88 || urgency >= 92) {
    classification = 'Prioritas';
  } else if (totalRating >= 72) {
    classification = 'Unggulan';
  }
  return { totalRating, classification };
}

export function inferKodeProgramArkas(standarSNP: RKASItem['standarSNP'], namaKegiatan: string): string {
  const lower = namaKegiatan.toLowerCase();
  if (lower.includes('listrik') || lower.includes('internet') || lower.includes('daya dan jasa')) return '06.07.01';
  if (lower.includes('rapat') || lower.includes('administrasi') || lower.includes('tamu')) return '06.05.06';
  if (lower.includes('babat') || lower.includes('pemeliharaan') || lower.includes('prasarana') || lower.includes('ruang')) return '05.08.01';
  if (lower.includes('field trip') || lower.includes('kunjungan')) return '02.03.01';
  if (lower.includes('literasi') || lower.includes('buku')) return '02.02.01';
  if (lower.includes('numerasi') || lower.includes('matematika')) return '02.02.02';
  if (lower.includes('guru') || lower.includes('pmm') || lower.includes('workshop')) return '04.06.01';
  if (lower.includes('asesmen') || lower.includes('ujian')) return '08.04.01';
  if (lower.includes('ekstrakurikuler') || lower.includes('kesenian') || lower.includes('pramuka') || lower.includes('klub')) return '03.03.01';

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
  if (lower.includes('field trip')) {
    return { triwulan: 3, jadwalBulan: 'Agustus - September (TW III)' };
  }
  if (lower.includes('literasi') || lower.includes('numerasi')) {
    return { triwulan: 2, jadwalBulan: 'Februari - November (TW I - IV)' };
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
    Prioritas: 0.50,
    Unggulan: 0.35,
    Pilihan: 0.15,
  };

  const order: ProgramClassification[] = ['Prioritas', 'Unggulan', 'Pilihan'];
  const groups: Record<ProgramClassification, RKASItem[]> = {
    Prioritas: items.filter(i => i.classification === 'Prioritas'),
    Unggulan: items.filter(i => i.classification === 'Unggulan'),
    Pilihan: items.filter(i => i.classification === 'Pilihan'),
  };

  const activeTiers = order.filter(cls => groups[cls].length > 0);
  const activeShareSum = activeTiers.reduce((sum, cls) => sum + baseShares[cls], 0);
  if (activeShareSum === 0) return items;

  // Calculate exact tier budgets summing up to 100% of paguBosp (zero remainder)
  const tierBudgets: Record<ProgramClassification, number> = {
    Prioritas: 0,
    Unggulan: 0,
    Pilihan: 0,
  };

  let remainingPaguForTiers = paguBosp;
  activeTiers.forEach((cls, idx) => {
    if (idx === activeTiers.length - 1) {
      tierBudgets[cls] = remainingPaguForTiers;
    } else {
      const share = baseShares[cls] / activeShareSum;
      const budget = Math.round((paguBosp * share) / 1000) * 1000;
      tierBudgets[cls] = budget;
      remainingPaguForTiers -= budget;
    }
  });

  const updatedMap = new Map<string, RKASItem>();

  activeTiers.forEach((cls) => {
    const tierItems = groups[cls];
    const tierBudget = tierBudgets[cls];
    const totalWeight = tierItems.reduce((sum, item) => sum + Math.max(10, item.totalRating), 0);

    // Prefer an item with volume === 1 to absorb exact tier remainder cleanly
    let absorberIdx = tierItems.findIndex(i => (i.volume || 1) === 1);
    if (absorberIdx === -1) absorberIdx = tierItems.length - 1;

    let remainingTierBudget = tierBudget;

    // First pass: allocate all non-absorber items in the tier
    tierItems.forEach((item, idx) => {
      if (idx === absorberIdx) return;
      const weight = Math.max(10, item.totalRating) / totalWeight;
      const rawTarget = Math.round((tierBudget * weight) / 1000) * 1000;
      const safeVolume = Math.max(1, item.volume || 1);
      const hargaSatuan = Math.max(1000, Math.floor(rawTarget / safeVolume / 1000) * 1000);
      const totalAnggaran = Math.min(remainingTierBudget, safeVolume * hargaSatuan);
      const adjustedHarga = safeVolume > 0 ? Math.floor(totalAnggaran / safeVolume) : totalAnggaran;
      const finalTotal = safeVolume * adjustedHarga;

      remainingTierBudget = Math.max(0, remainingTierBudget - finalTotal);

      const schedule = getScheduleForClassification(cls, item.namaKegiatan, idx);
      const kodeProgramArkas = item.kodeProgramArkas || inferKodeProgramArkas(item.standarSNP, item.namaKegiatan);

      updatedMap.set(item.id, {
        ...item,
        kodeProgramArkas,
        volume: safeVolume,
        hargaSatuan: adjustedHarga,
        totalAnggaran: finalTotal,
        triwulan: schedule.triwulan,
        jadwalBulan: schedule.jadwalBulan,
      });
    });

    // Second pass: absorber item takes the exact remaining budget of the tier
    const absorber = tierItems[absorberIdx];
    const absorberSchedule = getScheduleForClassification(cls, absorber.namaKegiatan, absorberIdx);
    const absorberKode = absorber.kodeProgramArkas || inferKodeProgramArkas(absorber.standarSNP, absorber.namaKegiatan);
    const absorberVol = Math.max(1, absorber.volume || 1);

    if (absorberVol === 1) {
      updatedMap.set(absorber.id, {
        ...absorber,
        kodeProgramArkas: absorberKode,
        volume: 1,
        hargaSatuan: remainingTierBudget,
        totalAnggaran: remainingTierBudget,
        triwulan: absorberSchedule.triwulan,
        jadwalBulan: absorberSchedule.jadwalBulan,
      });
    } else {
      const perUnit = Math.floor(remainingTierBudget / absorberVol);
      const exactTotal = perUnit * absorberVol;
      updatedMap.set(absorber.id, {
        ...absorber,
        kodeProgramArkas: absorberKode,
        volume: absorberVol,
        hargaSatuan: perUnit,
        totalAnggaran: exactTotal,
        triwulan: absorberSchedule.triwulan,
        jadwalBulan: absorberSchedule.jadwalBulan,
      });
    }
  });

  // Final global check: ensure totalAnggaran === paguBosp with Rp 0 remaining balance
  const result = items.map(item => updatedMap.get(item.id) || item);
  const currentSum = result.reduce((sum, item) => sum + item.totalAnggaran, 0);
  const globalRemainder = paguBosp - currentSum;

  if (globalRemainder !== 0 && result.length > 0) {
    // Find any item with volume === 1 (preferring Unggulan or Pilihan or last item)
    let targetIdx = [...result].reverse().findIndex(i => i.volume === 1);
    if (targetIdx !== -1) {
      targetIdx = result.length - 1 - targetIdx;
      const target = result[targetIdx];
      const nextTotal = Math.max(0, target.totalAnggaran + globalRemainder);
      result[targetIdx] = {
        ...target,
        hargaSatuan: nextTotal,
        totalAnggaran: nextTotal,
      };
    } else {
      // Convert last item to 1 Paket so exact Rupiah matches Pagu BOSP
      const last = result[result.length - 1];
      const nextTotal = Math.max(0, last.totalAnggaran + globalRemainder);
      result[result.length - 1] = {
        ...last,
        volume: 1,
        satuan: 'Paket',
        hargaSatuan: nextTotal,
        totalAnggaran: nextTotal,
      };
    }
  }

  return result;
}
