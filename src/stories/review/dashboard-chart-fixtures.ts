export const radar = { notes: 54, chord: 62, peak: 41, charge: 58, scratch: 22, soflan: 39 };
export const rivalRadar = { notes: 49, chord: 45, peak: 53, charge: 59, scratch: 38, soflan: 44 };

export const distributionPeriods = ["day", "week", "month"] as const;
export const bpiHistory = Object.fromEntries(distributionPeriods.map((period, index) => [
  period,
  Array.from({ length: 18 }, (_, i) => {
    const totalBpi = 35 + i * 1.3 + [3, -1, 2, 0, 1][i % 5];
    const day = new Date(Date.UTC(2025, index * 2, 1 + i * [1, 7, 30][index]));
    return {
      date: day.toISOString().slice(0, 10),
      min: totalBpi - 18, max: totalBpi + 23,
      p25: totalBpi - 8, median: totalBpi, p75: totalBpi + 9,
      count: 56 + i * 3, totalBpi, totalBpiTop75: totalBpi - 8,
      totalBpiTop25: totalBpi + 9, efficiency: 65 + (i * 7 % 26),
    };
  }),
]));
