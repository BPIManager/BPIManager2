"use client";

import { useMemo } from "react";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  goalSortOptions,
  PER_TARGET_SORT_KEYS,
  rivalSortOptions,
  scoreRateSortOption,
  soleSortOptions,
  sortOptions,
  sortOrderOptions,
  tendencySortOptions,
} from "@/constants/ui/sort";
import { FilterParamsFrontend } from "@/types/songs/score";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import {
  FilterBarContainer,
  FilterCheckboxGroup,
  FilterSearchInput,
  FilterSelect,
} from "@/components/partials/common/ListControls/FilterControls";
import { SlidersHorizontal } from "lucide-react";
import { toggleArrayItem } from "@/hooks/common/useToggleArray";
import { SELF_BEST_COMPARE } from "@/constants/logic/compareTarget";
import { useTranslation } from "@/hooks/common/useTranslation";
import { type TranslationKey } from "@/lib/i18n/translations";
import { countAdvancedFilters } from "@/utils/songs/advancedFilterCount";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

/** プレイ状態: プレイ済のみ(true) → 未プレイのみ(false) → 両方(null、[-]表示) の順に切り替える */
const nextPlayState = (v: boolean | null | undefined): boolean | null =>
  v === true ? false : v === false ? null : true;

const toCheckState = (
  v: boolean | null | undefined,
): boolean | "indeterminate" =>
  v === true ? true : v === false ? false : "indeterminate";

interface SongFilterBarProps {
  params: FilterParamsFrontend;
  onParamsChange: (params: Partial<FilterParamsFrontend>) => void;
  onOpenAdvancedFilter: () => void;
  totalCount: number;
  disableVersionSelect?: boolean;
  withRivals?: "full" | "score-only" | false;
  withSelfCompare?: boolean;
  /** 比較対象に「自己歴代」(更新前時点の全バージョン自己ベスト)を追加する。更新ログ用 */
  withSelfBestCompare?: boolean;
  /** 比較対象とのEX差(プラス/マイナス)で絞り込むセレクトを出す。更新ログ用 */
  withCompareResultFilter?: boolean;
  /** 自己歴代を出したバージョンで絞り込むセレクトを出す（比較対象が自己歴代のときのみ意味を持つ）。比較ページ用 */
  withBestVersionFilter?: boolean;
  /** 詳細フィルターに「プレイ状態」がある一覧のとき true（バッジの件数に含める） */
  withPlayStateFilter?: boolean;
  withScoreRate?: boolean;
  /** 目標までの距離などのソートを追加する（一覧の曲に `goal` があるとき） */
  withGoalSort?: boolean;
  /** 伸びしろ・要素の強さのソートを追加する（一覧の曲に `tendency` があるとき） */
  withTendencySort?: boolean;
  currentVersion?: string;
  /** LEVELチェックボックスの選択肢（1 つなら出さない。既定: ☆11/12。全曲ページでは☆1〜12を渡す） */
  levelItems?: number[];
  /** DIFFICULTYチェックボックスの選択肢（既定: HYPER/ANOTHER/LEGGENDARIA。全曲ページではBEGINNER/NORMALも渡す） */
  difficultyItems?: string[];
  /** ソート選択肢から除外するsortKey（BPI算出対象外の全曲ページで"bpi"を除く場合等） */
  excludeSortKeys?: string[];
  /** 複数ターゲット比較時の各ターゲット名。2件以上のとき、ライバル系のソート選択肢をターゲットごとに増やす */
  rivalLabels?: string[];
}

const SongFilterBar = ({
  params,
  onParamsChange,
  onOpenAdvancedFilter,
  totalCount,
  disableVersionSelect,
  withRivals,
  withSelfCompare = false,
  withSelfBestCompare = false,
  withCompareResultFilter = false,
  withBestVersionFilter = false,
  withPlayStateFilter = false,
  withScoreRate = false,
  withGoalSort = false,
  withTendencySort = false,
  currentVersion,
  levelItems = [11, 12],
  difficultyItems = IIDX_DIFFICULTIES,
  excludeSortKeys = [],
  rivalLabels,
}: SongFilterBarProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const currentStoreVersion = router.query.version;

  const translateOpts = (opts: { label: string; value: string }[]) =>
    opts.map((o) => ({ ...o, label: t(`sort.${o.value}` as TranslationKey) }));

  const compareVersionOptions = useMemo(() => {
    const base = versionsNonDisabledCollection.filter(
      (v) =>
        v.value !==
        (currentVersion ?? String(currentStoreVersion ?? latestVersion)),
    );
    const selfBest = withSelfBestCompare
      ? [{ label: t("filter.selfBest"), value: SELF_BEST_COMPARE }]
      : [];
    return [
      { label: t("filter.noCompare"), value: "none" },
      ...selfBest,
      ...base,
    ];
  }, [currentVersion, currentStoreVersion, withSelfBestCompare, t]);

  const advancedCount = countAdvancedFilters(params, {
    playState: withPlayStateFilter,
  });

  const hasCompare = params.compareVersion && params.compareVersion !== "none";

  const targetCount = rivalLabels?.length ?? 0;

  // ライバル系のソートは、複数ターゲット時に「<項目> (RIVAL1)」「<項目> (RIVAL2)」…と選択肢を増やす
  const expandRivalSortOptions = (opts: { label: string; value: string }[]) =>
    targetCount < 2
      ? opts
      : opts.flatMap((o) =>
          (PER_TARGET_SORT_KEYS as readonly string[]).includes(o.value)
            ? Array.from({ length: targetCount }, (_, i) => ({
                label: `${o.label} (RIVAL${i + 1})`,
                value: i === 0 ? o.value : `${o.value}#${i}`,
              }))
            : [o],
        );

  const combinedSortOptions = useMemo(() => {
    const base = withRivals
      ? [
          ...translateOpts(sortOptions),
          ...expandRivalSortOptions(translateOpts(rivalSortOptions)),
        ]
      : [
          ...(withGoalSort ? translateOpts(goalSortOptions) : []),
          ...(withTendencySort ? translateOpts(tendencySortOptions) : []),
          ...translateOpts(soleSortOptions),
          ...(withScoreRate ? translateOpts([scoreRateSortOption]) : []),
          ...translateOpts(sortOptions),
        ];
    const filtered =
      excludeSortKeys.length > 0
        ? base.filter((o) => !excludeSortKeys.includes(o.value))
        : base;
    if (hasCompare) return [...filtered];
    return filtered;
    // translateOpts は毎レンダー生成されるが挙動は t だけで決まるため、依存から除外して無意味な再計算を防ぐ。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    withRivals,
    withScoreRate,
    withGoalSort,
    withTendencySort,
    hasCompare,
    excludeSortKeys,
    targetCount,
    t,
  ]);

  // 比較系の選択肢に "bpi" は無く、並び順が同じ "myBpi" として表示する
  const currentSortKey = params.sortKey || "bpi";
  const sortSelectValue =
    withRivals && currentSortKey === "bpi" ? "myBpi" : currentSortKey;

  return (
    <FilterBarContainer totalCount={totalCount}>
      <Inline gap="md" wrap align="stretch" fullWidth marginBottom="lg">
        {!disableVersionSelect && (
          <FilterSelect
            value={String(currentStoreVersion ?? latestVersion)}
            onValueChange={(newVersion) => {
              router.push({
                pathname: router.pathname,
                query: { ...router.query, version: newVersion },
              });
            }}
            options={versionsNonDisabledCollection}
            placeholder="Version"
            className="flex-1 min-w-27.5"
          />
        )}
        <FilterSelect
          value={sortSelectValue}
          onValueChange={(val) =>
            onParamsChange({
              sortKey: val as FilterParamsFrontend["sortKey"],
            })
          }
          options={combinedSortOptions}
          placeholder={t("filter.sort")}
          className="flex-1 min-w-27.5"
        />
        <FilterSelect
          value={params.sortOrder || "desc"}
          onValueChange={(val) =>
            onParamsChange({ sortOrder: val as "asc" | "desc" })
          }
          options={sortOrderOptions.map((o) => ({
            ...o,
            label: t(`sort.${o.value}` as TranslationKey),
          }))}
          placeholder={t("filter.order")}
          className="w-22.5 shrink-0"
        />
      </Inline>

      <Inline gap="md" align="center" fullWidth marginBottom="lg">
        <FilterSearchInput
          value={params.search || ""}
          onChange={(val) => onParamsChange({ search: val })}
        />
        {withSelfCompare && (
          <div className="relative flex-1 h-9">
            <FilterSelect
              value={params.compareVersion || ""}
              onValueChange={(val) =>
                onParamsChange({
                  compareVersion: val === "none" ? undefined : val,
                  ...(val === "none" ? { compareResult: undefined } : {}),
                })
              }
              options={compareVersionOptions}
              placeholder={t("filter.compareVersion")}
              className="h-9"
            />
          </div>
        )}
        {withBestVersionFilter && (
          <div className="relative flex-1 h-9">
            <FilterSelect
              value={params.bestVersion || "all"}
              onValueChange={(val) =>
                onParamsChange({ bestVersion: val === "all" ? undefined : val })
              }
              options={[
                { label: t("filter.bestVersion.all"), value: "all" },
                ...versionsNonDisabledCollection,
              ]}
              placeholder={t("filter.bestVersion")}
              className="h-9"
            />
          </div>
        )}
        {withSelfCompare && withCompareResultFilter && hasCompare && (
          <div className="relative flex-1 h-9">
            <FilterSelect
              value={params.compareResult || "all"}
              onValueChange={(val) =>
                onParamsChange({
                  compareResult:
                    val === "all" ? undefined : (val as "plus" | "minus"),
                })
              }
              options={[
                { label: t("filter.compareResult.all"), value: "all" },
                { label: t("filter.compareResult.plus"), value: "plus" },
                { label: t("filter.compareResult.minus"), value: "minus" },
              ]}
              placeholder={t("filter.compareResult.all")}
              className="h-9"
            />
          </div>
        )}
        <Button
          variant="outline"
          size="icon"
          position="relative"
          borderColor="default"
          hoverBackground="overlay-base"
          height="9"
          width="9"
          noShrink
          onClick={onOpenAdvancedFilter}
          aria-label={
            advancedCount > 0
              ? `${t("filter.advancedFilter")} (${advancedCount})`
              : t("filter.advancedFilter")
          }
        >
          <SlidersHorizontal size={18} />
          {advancedCount > 0 && (
            <Inline
              asChild
              align="center"
              justify="center"
              radius="full"
              paddingX="xs"
            >
              <Text
                aria-hidden="true"
                minWidth="4"
                className="absolute -right-1.5 -top-1.5 h-4 bg-bpim-primary"
                variant="inherit"
                size="10px"
                weight="bold"
                color="white"
                leading="none"
              >
                {advancedCount}
              </Text>
            </Inline>
          )}
        </Button>
      </Inline>

      <Inline gap="3xl" wrap align="center">
        {levelItems.length > 1 && (
          <FilterCheckboxGroup
            label="LEVEL"
            items={levelItems}
            selected={params.levels}
            onToggle={(v) =>
              onParamsChange({ levels: toggleArrayItem(params.levels, v) })
            }
            getLabel={(v) => `☆${v}`}
          />
        )}
        <FilterCheckboxGroup
          label="DIFFICULTY"
          items={difficultyItems}
          selected={params.difficulties}
          onToggle={(v) =>
            onParamsChange({
              difficulties: toggleArrayItem(params.difficulties, v),
            })
          }
          getLabel={(v) => v[0]}
        />
      </Inline>

      {withRivals === "full" && (
        <Inline
          borderSide="top"
          paddingTop="lg"
          gap="3xl"
          wrap
          align="stretch"
          border="default"
          marginTop="lg"
        >
          <Stack gap="sm">
            <Text variant="eyebrow">{t("filter.playState")}</Text>
            <Inline gap="xl" align="center">
              <Inline asChild gap="md" align="center">
                <Text as="label" variant="inherit" cursor="pointer">
                  <Checkbox
                    checked={toCheckState(params.isMyPlayed)}
                    onCheckedChange={() =>
                      onParamsChange({
                        isMyPlayed: nextPlayState(params.isMyPlayed),
                      })
                    }
                  />
                  <Text
                    groupHoverColor="text"
                    transition="colors"
                    variant="strong-small"
                  >
                    {t("filter.myPlayed")}
                  </Text>
                </Text>
              </Inline>
              <Inline asChild gap="md" align="center">
                <Text as="label" variant="inherit" cursor="pointer">
                  <Checkbox
                    checked={toCheckState(params.isRivalPlayed)}
                    onCheckedChange={() =>
                      onParamsChange({
                        isRivalPlayed: nextPlayState(params.isRivalPlayed),
                      })
                    }
                  />
                  <Text
                    groupHoverColor="text"
                    transition="colors"
                    variant="strong-small"
                  >
                    {t("filter.rivalPlayed")}
                  </Text>
                </Text>
              </Inline>
            </Inline>
          </Stack>
        </Inline>
      )}
    </FilterBarContainer>
  );
};

export default SongFilterBar;
