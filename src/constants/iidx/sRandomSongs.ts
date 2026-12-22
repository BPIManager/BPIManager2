import type { IidxDifficulty } from "@/types/iidx/difficulty";

/** S-RANDOM にしたときの難しさ（難しい順） */
export const S_RANDOM_TIERS = ["S", "A", "B", "C", "D"] as const;
export type SRandomTier = (typeof S_RANDOM_TIERS)[number];

export interface SRandomSong {
  title: string;
  difficulty: IidxDifficulty;
  /** 推奨オプションに S-RANDOM を出すか。鍵盤の間隔が 102 ms（BPM 147 の 16 分）より短い所が 10 回以下で皿の少ない譜面のうち、向くか迷うものを除く */
  recommended: boolean;
  /** 鍵盤の間隔が 102 ms より短い所の数。S-RANDOM では縦連打になって押せない */
  bursts: number;
  /** 皿の割合（全体のノーツに対する %）。皿と同時に押す鍵盤の配置も毎回変わる */
  scratch: number;
}

/** S-RANDOM 難易度表。各段階の先頭が基準曲 */
export const S_RANDOM_SONGS: Record<SRandomTier, readonly SRandomSong[]> = {
  S: [
    { title: "Blue Rain", difficulty: "LEGGENDARIA", recommended: true, bursts: 2, scratch: 2.1 },
    { title: "Timepiece phase II", difficulty: "ANOTHER", recommended: true, bursts: 5, scratch: 4.6 },
    { title: "龍王の霊廟(Mausoleum Of The Primal Dragon)", difficulty: "LEGGENDARIA", recommended: true, bursts: 2, scratch: 1.2 },
    { title: "Rise'n Beauty", difficulty: "LEGGENDARIA", recommended: true, bursts: 2, scratch: 0.7 },
    { title: "fffff", difficulty: "ANOTHER", recommended: false, bursts: 19, scratch: 3.6 },
  ],
  A: [
    { title: "thunder HOUSE NATION Remix", difficulty: "LEGGENDARIA", recommended: true, bursts: 0, scratch: 1.5 },
    { title: "Timepiece phase II (CN Ver.)", difficulty: "ANOTHER", recommended: true, bursts: 4, scratch: 2.8 },
    { title: "DRUNK MONKY", difficulty: "ANOTHER", recommended: true, bursts: 5, scratch: 2.8 },
    { title: "255", difficulty: "ANOTHER", recommended: true, bursts: 9, scratch: 9.8 },
    { title: "量子の海のリントヴルム", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 3.1 },
    { title: "BITTER CHOCOLATE STRIKER", difficulty: "ANOTHER", recommended: false, bursts: 13, scratch: 6.4 },
    { title: "GO OVER WITH GLARE -ROOTAGE 26-", difficulty: "ANOTHER", recommended: false, bursts: 11, scratch: 4.5 },
    { title: "Raspberry Railgun", difficulty: "ANOTHER", recommended: false, bursts: 20, scratch: 4 },
    { title: "CODE:1 [revision1.0.1]", difficulty: "ANOTHER", recommended: false, bursts: 18, scratch: 4.7 },
    { title: "神っぽいな", difficulty: "LEGGENDARIA", recommended: false, bursts: 12, scratch: 8.7 },
  ],
  B: [
    { title: "INORI", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 1.9 },
    { title: "IMPLANTATION", difficulty: "ANOTHER", recommended: true, bursts: 1, scratch: 1.6 },
    { title: "Inner Spirit", difficulty: "ANOTHER", recommended: true, bursts: 7, scratch: 8.4 },
    { title: "龍王の霊廟(Mausoleum Of The Primal Dragon)", difficulty: "ANOTHER", recommended: true, bursts: 1, scratch: 1.4 },
    { title: "Around The Galaxy", difficulty: "ANOTHER", recommended: true, bursts: 3, scratch: 2.4 },
    { title: "IDOL syndrome.", difficulty: "LEGGENDARIA", recommended: true, bursts: 7, scratch: 4.8 },
    { title: "THE DEEP STRIKER", difficulty: "LEGGENDARIA", recommended: true, bursts: 0, scratch: 7.5 },
    { title: "DREAM OF SPACE UFO ABDUCTION", difficulty: "ANOTHER", recommended: false, bursts: 8, scratch: 2 },
    { title: "THE FALLEN", difficulty: "ANOTHER", recommended: true, bursts: 6, scratch: 7 },
    { title: "神のシナリオ", difficulty: "ANOTHER", recommended: false, bursts: 14, scratch: 5.6 },
    { title: "Sense 2007", difficulty: "ANOTHER", recommended: false, bursts: 17, scratch: 12.9 },
    { title: "Y&Co. is dead or alive", difficulty: "ANOTHER", recommended: false, bursts: 18, scratch: 11.5 },
    { title: "Caldwell 99", difficulty: "LEGGENDARIA", recommended: false, bursts: 16, scratch: 13.4 },
    { title: "eRAseRmOToRpHAntOM", difficulty: "ANOTHER", recommended: false, bursts: 11, scratch: 5.8 },
    { title: "MENTAL MELTDOWN", difficulty: "ANOTHER", recommended: false, bursts: 12, scratch: 8.9 },
    { title: "Constellation", difficulty: "ANOTHER", recommended: false, bursts: 18, scratch: 3.2 },
    { title: "SEQUENCE CAT", difficulty: "ANOTHER", recommended: false, bursts: 2, scratch: 3 },
    { title: "Chronos", difficulty: "LEGGENDARIA", recommended: false, bursts: 16, scratch: 7.6 },
  ],
  C: [
    { title: "GRID KNIGHT", difficulty: "LEGGENDARIA", recommended: true, bursts: 0, scratch: 3.7 },
    { title: "(This Is Not) The Angels", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 5.5 },
    { title: "SABER WING", difficulty: "ANOTHER", recommended: true, bursts: 3, scratch: 3.3 },
    { title: "Explorer feat. ぷにぷに電機", difficulty: "LEGGENDARIA", recommended: true, bursts: 4, scratch: 3.8 },
    { title: "LIKE A VAMPIRE", difficulty: "ANOTHER", recommended: true, bursts: 2, scratch: 5.1 },
    { title: "Beyond The Seven", difficulty: "ANOTHER", recommended: false, bursts: 10, scratch: 4.4 },
    { title: "Blue Rain", difficulty: "ANOTHER", recommended: true, bursts: 1, scratch: 3 },
    { title: "カゴノトリ～弐式～", difficulty: "ANOTHER", recommended: true, bursts: 2, scratch: 1.7 },
    { title: "Line 4 Ruin", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 3.6 },
    { title: "Programmed Sun", difficulty: "ANOTHER", recommended: true, bursts: 3, scratch: 5.8 },
    { title: "THE DEEP STRIKER", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 8.5 },
    { title: "Love Is Eternity", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 3.5 },
    { title: "Pollinosis", difficulty: "ANOTHER", recommended: true, bursts: 2, scratch: 6.5 },
    { title: "BLOCKS", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 2.3 },
    { title: "mosaic", difficulty: "ANOTHER", recommended: false, bursts: 14, scratch: 8.8 },
    { title: "ミラージュ・レジデンス", difficulty: "LEGGENDARIA", recommended: false, bursts: 17, scratch: 6.3 },
    { title: "WISE UP!", difficulty: "LEGGENDARIA", recommended: false, bursts: 20, scratch: 1.9 },
    { title: "GIGANT", difficulty: "LEGGENDARIA", recommended: false, bursts: 19, scratch: 5.9 },
    { title: "Into The Madness", difficulty: "ANOTHER", recommended: false, bursts: 20, scratch: 9.7 },
    { title: "Caldwell 99", difficulty: "ANOTHER", recommended: false, bursts: 14, scratch: 7.8 },
    { title: "2 tribe 4 K", difficulty: "ANOTHER", recommended: false, bursts: 15, scratch: 5.1 },
    { title: "Red Soul", difficulty: "ANOTHER", recommended: false, bursts: 3, scratch: 15.5 },
    { title: "Lawes's Parotia", difficulty: "ANOTHER", recommended: false, bursts: 14, scratch: 5.7 },
    { title: "Exhaust Hype", difficulty: "ANOTHER", recommended: false, bursts: 17, scratch: 9.6 },
  ],
  D: [
    { title: "SPACE FIGHT", difficulty: "ANOTHER", recommended: true, bursts: 3, scratch: 4.6 },
    { title: "Harmony and Lovely", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 0.8 },
    { title: "Chronos", difficulty: "ANOTHER", recommended: false, bursts: 10, scratch: 7.9 },
    { title: "Insane Techniques", difficulty: "ANOTHER", recommended: true, bursts: 6, scratch: 13.7 },
    { title: "Wanna Party?", difficulty: "LEGGENDARIA", recommended: true, bursts: 0, scratch: 2.2 },
    { title: "OOO", difficulty: "LEGGENDARIA", recommended: true, bursts: 1, scratch: 4.5 },
    { title: "PLEASE DON'T GO", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 8.6 },
    { title: "Broadbanded", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 4.3 },
    { title: "Kailua", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 4.8 },
    { title: "Rave*it!! Rave*it!!", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 10.3 },
    { title: "Logic Board", difficulty: "ANOTHER", recommended: true, bursts: 0, scratch: 6 },
    { title: "TRIP THE DEEP", difficulty: "ANOTHER", recommended: false, bursts: 11, scratch: 18.5 },
    { title: "AFRO KNUCKLE", difficulty: "ANOTHER", recommended: false, bursts: 18, scratch: 8.1 },
    { title: "HIGH", difficulty: "LEGGENDARIA", recommended: false, bursts: 13, scratch: 6.9 },
    { title: "Click Again", difficulty: "ANOTHER", recommended: false, bursts: 19, scratch: 10.9 },
    { title: "SWEETEST SAVAGE", difficulty: "ANOTHER", recommended: false, bursts: 18, scratch: 19.5 },
    { title: "Sinus Iridum", difficulty: "HYPER", recommended: false, bursts: 15, scratch: 2.8 },
    { title: "Sense 2007", difficulty: "HYPER", recommended: false, bursts: 16, scratch: 14.8 },
  ],
};
