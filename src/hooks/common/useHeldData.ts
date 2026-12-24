import { useState } from "react";

/**
 * 条件を変えて取り直す間、前の値を持ち続ける（数値やグラフを前の値から動かすため）。
 *
 * @param data - 今の条件の値（未取得なら undefined）
 * @param isLoading - 今の条件の値を取得しているか
 * @param owner - 値の持ち主（ユーザー ID 等）。変わったら前の値を捨てる
 * @returns 表示する値と、それが前の条件の値かどうか
 */
export function useHeldData<T>(
  data: T | undefined,
  isLoading: boolean,
  owner: string | undefined,
): { data: T | undefined; isStale: boolean } {
  const [held, setHeld] = useState<{ data: T; owner?: string } | null>(null);

  if (data !== undefined && (held?.data !== data || held.owner !== owner)) {
    setHeld({ data, owner });
  }

  const isStale =
    data === undefined && isLoading && held !== null && held.owner === owner;
  return { data: isStale ? held.data : data, isStale };
}
