import { S_RANDOM_SONGS, S_RANDOM_TIERS, type SRandomTier } from "@/constants/iidx/sRandomSongs";

const keyOf = (s: { title: string; difficulty: string | null }) => `${s.title}[${s.difficulty}]`;

const recommended = new Map(S_RANDOM_TIERS.flatMap((tier) => S_RANDOM_SONGS[tier].filter((s) => s.recommended).map((s) => [keyOf(s), tier] as const)));

/** S-RANDOM をすすめる譜面なら、S-RANDOM 難易度表の段階。すすめない譜面は null */
export const recommendedSRandomTier = (song: { title: string; difficulty: string | null }): SRandomTier | null => recommended.get(keyOf(song)) ?? null;
