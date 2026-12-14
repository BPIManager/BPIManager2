import { translations } from "@/lib/i18n/translations";
import type { SongWithScore } from "@/types/songs/score";

export const previousVersionLabels = {
  previousLabel: translations["table.prevLabel"].ja,
  missingLabel: translations["table.noData"].ja,
};

export const songs: SongWithScore[] = [
  {
    songId: 1,
    title: "AA",
    bpm: "154",
    difficulty: "ANOTHER",
    difficultyLevel: 12,
    releasedVersion: 11,
    logId: 10,
    exScore: 3125,
    bpi: 39.28,
    clearState: "HARD CLEAR",
    missCount: 28,
    scoreAt: null,
    notes: 1834,
    kaidenAvg: null,
    wrScore: null,
    exDiff: 32,
    bpiDiff: 1.24,
    rival: {
      exScore: 3093,
      bpi: 38.04,
      clearState: "CLEAR",
      missCount: 37,
      lastPlayed: null,
    },
  },
  {
    songId: 2,
    title: "quasar",
    bpm: "155",
    difficulty: "HYPER",
    difficultyLevel: 9,
    releasedVersion: 9,
    logId: 11,
    exScore: 1758,
    bpi: null,
    clearState: "CLEAR",
    missCount: 10,
    scoreAt: null,
    notes: 901,
    kaidenAvg: null,
    wrScore: null,
  },
];

