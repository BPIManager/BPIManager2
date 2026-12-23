import type { IidxDifficulty } from "@/types/iidx/difficulty";

/** S-RANDOM にしたときの難しさ（難しい順） */
export const S_RANDOM_TIERS = ["S", "A", "B", "C", "D"] as const;
export type SRandomTier = (typeof S_RANDOM_TIERS)[number];

export interface SRandomSong {
  title: string;
  difficulty: IidxDifficulty;
  /**
   * 推奨オプションに S-RANDOM を出すか。鍵盤の間隔が 102 ms（BPM 147 の 16 分）より短い所が、少なく（20 か所未満）、
   * 長く続かず（20 連未満）、皿も少ない譜面のうち、向かないものと向くか迷うものを除く
   */
  recommended: boolean;
}

/** S-RANDOM 難易度表。各段階の先頭が基準曲 */
export const S_RANDOM_SONGS: Record<SRandomTier, readonly SRandomSong[]> = {
  S: [
    { title: "Blue Rain", difficulty: "LEGGENDARIA", recommended: false },
    { title: "Timepiece phase II", difficulty: "ANOTHER", recommended: false },
    { title: "龍王の霊廟(Mausoleum Of The Primal Dragon)", difficulty: "LEGGENDARIA", recommended: false },
    { title: "Rise'n Beauty", difficulty: "LEGGENDARIA", recommended: false },
    { title: "fffff", difficulty: "ANOTHER", recommended: false },
  ],
  A: [
    { title: "thunder HOUSE NATION Remix", difficulty: "LEGGENDARIA", recommended: true },
    { title: "Timepiece phase II (CN Ver.)", difficulty: "ANOTHER", recommended: false },
    { title: "DRUNK MONKY", difficulty: "ANOTHER", recommended: true },
    { title: "255", difficulty: "ANOTHER", recommended: true },
    { title: "量子の海のリントヴルム", difficulty: "ANOTHER", recommended: true },
    { title: "BITTER CHOCOLATE STRIKER", difficulty: "ANOTHER", recommended: false },
    { title: "GO OVER WITH GLARE -ROOTAGE 26-", difficulty: "ANOTHER", recommended: false },
    { title: "Raspberry Railgun", difficulty: "ANOTHER", recommended: false },
    { title: "CODE:1 [revision1.0.1]", difficulty: "ANOTHER", recommended: false },
    { title: "神っぽいな", difficulty: "LEGGENDARIA", recommended: false },
  ],
  B: [
    { title: "INORI", difficulty: "ANOTHER", recommended: true },
    { title: "IMPLANTATION", difficulty: "ANOTHER", recommended: true },
    { title: "龍王の霊廟(Mausoleum Of The Primal Dragon)", difficulty: "ANOTHER", recommended: true },
    { title: "Around The Galaxy", difficulty: "ANOTHER", recommended: true },
    { title: "IDOL syndrome.", difficulty: "LEGGENDARIA", recommended: false },
    { title: "THE DEEP STRIKER", difficulty: "LEGGENDARIA", recommended: true },
    { title: "DREAM OF SPACE UFO ABDUCTION", difficulty: "ANOTHER", recommended: false },
    { title: "THE FALLEN", difficulty: "ANOTHER", recommended: false },
    { title: "Inner Spirit", difficulty: "ANOTHER", recommended: false },
    { title: "神のシナリオ", difficulty: "ANOTHER", recommended: false },
    { title: "Sense 2007", difficulty: "ANOTHER", recommended: false },
    { title: "Y&Co. is dead or alive", difficulty: "ANOTHER", recommended: false },
    { title: "Caldwell 99", difficulty: "LEGGENDARIA", recommended: false },
    { title: "eRAseRmOToRpHAntOM", difficulty: "ANOTHER", recommended: false },
    { title: "MENTAL MELTDOWN", difficulty: "ANOTHER", recommended: false },
    { title: "Constellation", difficulty: "ANOTHER", recommended: false },
    { title: "SEQUENCE CAT", difficulty: "ANOTHER", recommended: false },
    { title: "Chronos", difficulty: "LEGGENDARIA", recommended: false },
  ],
  C: [
    { title: "GRID KNIGHT", difficulty: "LEGGENDARIA", recommended: true },
    { title: "(This Is Not) The Angels", difficulty: "ANOTHER", recommended: true },
    { title: "SABER WING", difficulty: "ANOTHER", recommended: false },
    { title: "Explorer feat. ぷにぷに電機", difficulty: "LEGGENDARIA", recommended: false },
    { title: "LIKE A VAMPIRE", difficulty: "ANOTHER", recommended: false },
    { title: "Beyond The Seven", difficulty: "ANOTHER", recommended: false },
    { title: "Blue Rain", difficulty: "ANOTHER", recommended: true },
    { title: "カゴノトリ～弐式～", difficulty: "ANOTHER", recommended: true },
    { title: "Line 4 Ruin", difficulty: "ANOTHER", recommended: true },
    { title: "Programmed Sun", difficulty: "ANOTHER", recommended: true },
    { title: "THE DEEP STRIKER", difficulty: "ANOTHER", recommended: true },
    { title: "Love Is Eternity", difficulty: "ANOTHER", recommended: true },
    { title: "Pollinosis", difficulty: "ANOTHER", recommended: true },
    { title: "BLOCKS", difficulty: "ANOTHER", recommended: true },
    { title: "mosaic", difficulty: "ANOTHER", recommended: false },
    { title: "ミラージュ・レジデンス", difficulty: "LEGGENDARIA", recommended: false },
    { title: "WISE UP!", difficulty: "LEGGENDARIA", recommended: false },
    { title: "GIGANT", difficulty: "LEGGENDARIA", recommended: false },
    { title: "Into The Madness", difficulty: "ANOTHER", recommended: false },
    { title: "Caldwell 99", difficulty: "ANOTHER", recommended: false },
    { title: "2 tribe 4 K", difficulty: "ANOTHER", recommended: false },
    { title: "Red Soul", difficulty: "ANOTHER", recommended: false },
    { title: "Lawes's Parotia", difficulty: "ANOTHER", recommended: false },
    { title: "Exhaust Hype", difficulty: "ANOTHER", recommended: false },
  ],
  D: [
    { title: "SPACE FIGHT", difficulty: "ANOTHER", recommended: true },
    { title: "Harmony and Lovely", difficulty: "ANOTHER", recommended: true },
    { title: "Chronos", difficulty: "ANOTHER", recommended: false },
    { title: "Insane Techniques", difficulty: "ANOTHER", recommended: true },
    { title: "Wanna Party?", difficulty: "LEGGENDARIA", recommended: true },
    { title: "OOO", difficulty: "LEGGENDARIA", recommended: true },
    { title: "PLEASE DON'T GO", difficulty: "ANOTHER", recommended: true },
    { title: "Broadbanded", difficulty: "ANOTHER", recommended: true },
    { title: "Kailua", difficulty: "ANOTHER", recommended: false },
    { title: "Rave*it!! Rave*it!!", difficulty: "ANOTHER", recommended: true },
    { title: "Logic Board", difficulty: "ANOTHER", recommended: true },
    { title: "TRIP THE DEEP", difficulty: "ANOTHER", recommended: false },
    { title: "AFRO KNUCKLE", difficulty: "ANOTHER", recommended: false },
    { title: "HIGH", difficulty: "LEGGENDARIA", recommended: false },
    { title: "Click Again", difficulty: "ANOTHER", recommended: false },
    { title: "SWEETEST SAVAGE", difficulty: "ANOTHER", recommended: false },
    { title: "Sinus Iridum", difficulty: "HYPER", recommended: false },
    { title: "Sense 2007", difficulty: "HYPER", recommended: false },
  ],
};
