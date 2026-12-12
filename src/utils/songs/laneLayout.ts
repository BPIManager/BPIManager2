export type PlaySide = "1P" | "2P";

/** 1P の並び（songPatterns.pattern）を、そのサイドでの配置番号（ランダムレーンチケットの番号）にする。2P は左右逆 */
export const ticketOf = (pattern: string, side: PlaySide): string => (side === "2P" ? [...pattern].reverse().join("") : pattern);

/** そのサイドでの配置番号を、1P の並びにする（ticketOf の逆。左右逆は 2 回で元に戻る） */
export const patternOf = ticketOf;

/**
 * 配置番号のとおりに鍵盤を入れ替えたときの、譜面のレーン → 画面の位置（0 は皿、1〜7 は左からの鍵盤）
 * @param ticket i 桁目が画面 i 番目に来る譜面のレーン
 */
export function screenLanes(ticket: string): number[] {
  const out = [0, 1, 2, 3, 4, 5, 6, 7];
  [...ticket].forEach((lane, i) => {
    out[Number(lane)] = i + 1;
  });
  return out;
}

/** 7 桁で 1〜7 を 1 回ずつ使う配置番号か */
export const isTicket = (s: string): boolean => /^[1-7]{7}$/.test(s) && new Set(s).size === 7;
