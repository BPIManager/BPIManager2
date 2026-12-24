import { useState, useMemo, useRef, useEffect } from "react";
import type { ParsedUrlQuery } from "querystring";
import { useListQuery } from "@/contexts/songs/ListQueryContext";
import {
  FilterParamsFrontend,
  ScoreFilterCondition,
  SongWithRival,
  SongWithScore,
} from "@/types/songs/score";
import { filterSongsFrontend } from "@/utils/songs/filter";
import { sortSongs } from "@/utils/songs/sort";

import { filterByPlayOptions } from "@/utils/songs/playOptions";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import {
  useNextTarget,
  type NextTargetScope,
} from "@/hooks/songs/useNextTarget";
import { useRecommendedPlayOptions } from "@/hooks/songs/useRecommendedPlayOptions";
import { PLAY_OPTIONS } from "@/types/songs/playOptions";

import { PAGE_SIZE } from "@/constants/logic/pagination";

/** URL値 → プレイ状態。"any" は未プレイ・プレイ済の両方を含む（null） */
const parsePlayState = (v: string): boolean | null =>
  v === "any" ? null : v === "true";

const toFilterKey = (q: ParsedUrlQuery) => {
  const { page: _page, ...rest } = q;
  return JSON.stringify(rest);
};

/** 共有 URL が途中で切れていても落ちないよう、読めなければ未指定にする */
function parseScoreFilters(
  raw: string | undefined,
): ScoreFilterCondition[] | undefined {
  if (!raw) return undefined;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as ScoreFilterCondition[])
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * URL（モーダルの中ではその場の状態）と連動した楽曲フィルター・ソート・ページングを管理するフック。
 * フィルター条件変更時はページを 1 に自動リセットする。
 *
 * @param data - フィルタリング対象の全楽曲スコア配列
 * @param nextTargetScope - 「次の目標まで」で並べるときに使う設定
 * @returns フィルターパラメータ・更新関数・ページング情報・表示楽曲配列
 */
export const useSongFilter = (
  data: SongWithScore[] | undefined,
  defaultsProp?: Pick<
    FilterParamsFrontend,
    | "isMyPlayed"
    | "isRivalPlayed"
    | "levels"
    | "difficulties"
    | "sortKey"
    | "sortOrder"
    | "compareVersion"
  >,
  nextTargetScope: NextTargetScope = "bpi",
) => {
  const nextTarget = useNextTarget(nextTargetScope);
  const { query, isReady, push, replace } = useListQuery();

  // 呼び出し側がインラインのオブジェクトを渡しても、中身が同じなら同一参照にして全曲の再フィルタを避ける
  const defaultsKey = JSON.stringify(defaultsProp ?? null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const defaults = useMemo(() => defaultsProp, [defaultsKey]);

  const params = useMemo((): FilterParamsFrontend => {
    if (!isReady)
      return {
        search: "",
        sortKey: defaults?.sortKey ?? "bpi",
        sortOrder: defaults?.sortOrder ?? "desc",
      };

    // ?levels=11&levels=12 のような配列は先頭だけを使う
    const q: Record<string, string | undefined> = Object.fromEntries(
      Object.entries(query).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]),
    );
    return {
      search: q.search || "",
      sortKey:
        (q.sortKey as FilterParamsFrontend["sortKey"]) ||
        defaults?.sortKey ||
        "bpi",
      sortOrder:
        (q.sortOrder as FilterParamsFrontend["sortOrder"]) ||
        defaults?.sortOrder ||
        "desc",
      compareVersion: q.compareVersion || defaults?.compareVersion,
      compareResult:
        q.compareResult === "plus" || q.compareResult === "minus"
          ? q.compareResult
          : undefined,
      bestVersion: q.bestVersion || undefined,
      levels: q.levels
        ? q.levels.split(",").map(Number)
        : (defaults?.levels ?? []),
      difficulties: q.difficulties
        ? q.difficulties.split(",")
        : (defaults?.difficulties ?? []),
      bpmMin: q.bpmMin ? Number(q.bpmMin) : undefined,
      bpmMax: q.bpmMax ? Number(q.bpmMax) : undefined,
      isSofran: q.isSofran === "true",
      excludeSofran: q.excludeSofran === "true",
      since: q.since,
      until: q.until,
      versions: q.versions ? q.versions.split(",").map(Number) : [],
      clearStates: q.clearStates ? q.clearStates.split(",") : [],
      isMyPlayed:
        q.isMyPlayed === undefined
          ? defaults?.isMyPlayed
          : parsePlayState(q.isMyPlayed),
      isRivalPlayed:
        q.isRivalPlayed === undefined
          ? defaults?.isRivalPlayed
          : parsePlayState(q.isRivalPlayed),
      scoreFilters: parseScoreFilters(q.scoreFilters),
      scoreFilterScope: q.scoreFilterScope === "either" ? "either" : undefined,
      missCountMin: q.missCountMin ? Number(q.missCountMin) : undefined,
      missCountMax: q.missCountMax ? Number(q.missCountMax) : undefined,
      radarCategories: q.radarCategories ? q.radarCategories.split(",") : [],
      playOptions: PLAY_OPTIONS.filter((o) =>
        q.playOptions?.split(",").includes(o),
      ),
    };
  }, [query, isReady, defaults]);

  const [side] = usePlaySide();
  const hasPlayOptions = (params.playOptions?.length ?? 0) > 0;
  const {
    items: recommendedOptions,
    error: filterError,
    isLoading: isFilterLoading,
  } = useRecommendedPlayOptions(hasPlayOptions);

  const prevFilterKey = useRef<string | null>(null);
  useEffect(() => {
    if (!isReady) return;
    const key = toFilterKey(query);
    if (prevFilterKey.current === null) {
      prevFilterKey.current = key;
      return;
    }
    if (prevFilterKey.current !== key && query.page !== undefined) {
      prevFilterKey.current = key;
      const { page: _page, ...rest } = query;
      replace(rest);
    } else {
      prevFilterKey.current = key;
    }
  }, [isReady, query, replace]);

  const page = useMemo(() => Number(query.page) || 1, [query.page]);

  const [pageSize, setPageSizeState] = useState<number | null>(PAGE_SIZE);

  const setPageSize = (size: number | null) => {
    setPageSizeState(size);
    const { page: _page, ...rest } = query;
    replace(rest);
  };

  const displaySongs = useMemo(() => {
    if (!data) return [];
    const hasFilter =
      params.search?.trim() !== "" ||
      (params.levels?.length ?? 0) > 0 ||
      (params.difficulties?.length ?? 0) > 0 ||
      (params.versions?.length ?? 0) > 0 ||
      params.bestVersion !== undefined ||
      params.bpmMin !== undefined ||
      params.bpmMax !== undefined ||
      params.isSofran ||
      params.excludeSofran ||
      params.since !== undefined ||
      params.until !== undefined ||
      params.isMyPlayed !== undefined ||
      params.isRivalPlayed !== undefined ||
      params.missCountMin !== undefined ||
      params.missCountMax !== undefined ||
      (params.scoreFilters?.length ?? 0) > 0 ||
      (params.radarCategories?.length ?? 0) > 0 ||
      hasPlayOptions;

    if (!hasFilter) {
      return [];
    }
    let filtered = filterSongsFrontend(data, params);
    if (hasPlayOptions) {
      filtered = filterByPlayOptions(
        filtered,
        recommendedOptions ?? [],
        side,
        params.playOptions ?? [],
      );
    }
    if (typeof params.isMyPlayed === "boolean") {
      filtered = filtered.filter((s) =>
        params.isMyPlayed ? s.exScore !== null : s.exScore === null,
      );
    }

    if (typeof params.isRivalPlayed === "boolean") {
      filtered = filtered.filter((s) => {
        // 複数ターゲット時は全ターゲットがプレー済みの譜面だけを「プレー済み」とみなす
        const targets = (s as SongWithRival).targets;
        if (targets) {
          const allPlayed = targets.every((t) => t.rival?.exScore != null);
          return params.isRivalPlayed ? allPlayed : !allPlayed;
        }
        return params.isRivalPlayed
          ? s.rival?.exScore !== null
          : s.rival?.exScore === null;
      });
    }
    return sortSongs(filtered, params, nextTarget);
  }, [data, params, hasPlayOptions, recommendedOptions, side, nextTarget]);

  const totalCount = displaySongs.length;

  const totalPages = useMemo(() => {
    if (pageSize === null) return 1;
    return Math.max(1, Math.ceil(totalCount / pageSize));
  }, [totalCount, pageSize]);

  useEffect(() => {
    if (!isReady || totalCount === 0) return;
    if (page > totalPages) {
      replace({ ...query, page: totalPages });
    }
  }, [totalPages, page, isReady, query, replace, totalCount]);

  const updateParams = (newParams: Partial<FilterParamsFrontend>) => {
    const nextQuery = { ...query };
    delete nextQuery.page;
    Object.entries(newParams).forEach(([key, value]) => {
      if (key === "scoreFilters" && Array.isArray(value)) {
        if (value.length > 0) nextQuery[key] = JSON.stringify(value);
        else delete nextQuery[key];
      } else if (Array.isArray(value)) {
        if (value.length > 0) nextQuery[key] = value.join(",");
        else delete nextQuery[key];
      } else if (
        value === null &&
        (key === "isMyPlayed" || key === "isRivalPlayed")
      ) {
        nextQuery[key] = "any";
      } else if (value === "" || value === undefined || value === null) {
        delete nextQuery[key];
      } else {
        nextQuery[key] = String(value);
      }
    });

    push(nextQuery);
  };

  const setPage = (newPage: number) => {
    push({ ...query, page: newPage });
  };

  const visibleSongs = useMemo(() => {
    if (pageSize === null) return displaySongs;
    const startRange = (page - 1) * pageSize;
    return displaySongs.slice(startRange, startRange + pageSize);
  }, [displaySongs, page, pageSize]);

  return {
    params,
    updateParams,
    page,
    setPage,
    pageSize,
    setPageSize,
    displaySongs,
    visibleSongs,
    totalCount,
    totalPages,
    /** 絞り込みに使うデータ（推奨オプション）の取得中。この間の一覧は空になる */
    isFilterLoading,
    /** 絞り込みに使うデータを取得できなかったときのエラー */
    filterError,
  };
};
