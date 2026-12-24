"use client";

import CountBadge from "@/components/ui/complex/feedback/count-badge/count-badge";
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
import { latestVersion } from "@/constants/iidx/iidxVersions";
import {
  FilterBarContainer,
  FilterSearchInput,
  FilterSelect,
} from "@/components/partials/common/ListControls/FilterControls";
import { SlidersHorizontal } from "lucide-react";
import { songFilterFeaturesOf, type SongFilterPreset } from "./presets";
import { toggleArrayItem } from "@/hooks/common/useToggleArray";
import { SELF_BEST_COMPARE } from "@/constants/logic/compareTarget";
import { useTranslation } from "@/hooks/common/useTranslation";
import { type TranslationKey } from "@/lib/i18n/translations";
import { countAdvancedFilters } from "@/utils/songs/advancedFilterCount";
import ToggleChip from "@/components/ui/complex/form/toggle-chip/toggle-chip";
import ScrollStrip from "@/components/ui/complex/layout/scroll-strip/scroll-strip";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";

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
  /** 一覧の用途。出す項目が決まる */
  preset: SongFilterPreset;
  currentVersion?: string;
  /** 複数ターゲット比較時の各ターゲット名。2件以上のとき、ライバル系のソート選択肢をターゲットごとに増やす */
  rivalLabels?: string[];
}

const SongFilterBar = ({
  params,
  onParamsChange,
  onOpenAdvancedFilter,
  totalCount,
  preset,
  currentVersion,
  rivalLabels,
}: SongFilterBarProps) => {
  const features = songFilterFeaturesOf(preset);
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
    const selfBest = features.selfBestCompare
      ? [{ label: t("filter.selfBest"), value: SELF_BEST_COMPARE }]
      : [];
    return [
      { label: t("filter.noCompare"), value: "none" },
      ...selfBest,
      ...base,
    ];
  }, [currentVersion, currentStoreVersion, features.selfBestCompare, t]);

  const advancedCount = countAdvancedFilters(params, {
    playState: !!features.playState,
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
    const base = features.rivals
      ? [
          ...(features.tendencySort ? translateOpts(tendencySortOptions) : []),
          ...translateOpts(sortOptions),
          ...expandRivalSortOptions(translateOpts(rivalSortOptions)),
        ]
      : [
          ...(features.goalSort ? translateOpts(goalSortOptions) : []),
          ...(features.tendencySort ? translateOpts(tendencySortOptions) : []),
          ...translateOpts(soleSortOptions),
          ...(features.scoreRateSort
            ? translateOpts([scoreRateSortOption])
            : []),
          ...translateOpts(sortOptions),
        ];
    return base.filter((o) => !features.excludeSortKeys?.includes(o.value));
    // translateOpts は毎レンダー生成されるが挙動は t だけで決まるため、依存から除外して無意味な再計算を防ぐ。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [features, targetCount, t]);

  // 比較系の選択肢に "bpi" は無く、並び順が同じ "myBpi" として表示する
  const currentSortKey = params.sortKey || "bpi";
  const sortSelectValue =
    features.rivals && currentSortKey === "bpi" ? "myBpi" : currentSortKey;

  const chips = (
    items: (number | string)[],
    selected: (number | string)[] | undefined,
    label: string,
    onToggle: (v: never) => void,
    text: (v: number | string) => string,
  ) => (
    <Flex role="group" aria-label={label} gap={1.5} shrink={0}>
      {items.map((v) => (
        <ToggleChip
          key={v}
          appearance="gauge"
          size="sm"
          pressed={!!selected?.includes(v)}
          aria-label={typeof v === "string" ? v : undefined}
          onClick={() => onToggle(v as never)}
        >
          {text(v)}
        </ToggleChip>
      ))}
    </Flex>
  );

  const chipRow = (
    <Flex gap={3}>
      {features.levelItems.length > 1 &&
        chips(
          features.levelItems,
          params.levels,
          t("filter.label.level"),
          (v: number) =>
            onParamsChange({ levels: toggleArrayItem(params.levels, v) }),
          (v) => `☆${v}`,
        )}
      {chips(
        features.difficultyItems,
        params.difficulties,
        t("filter.label.difficulty"),
        (v: string) =>
          onParamsChange({
            difficulties: toggleArrayItem(params.difficulties, v),
          }),
        (v) => String(v)[0],
      )}
    </Flex>
  );
  // レベルを全部並べる全曲の一覧だけ、横にスクロールさせる
  const toggles =
    features.levelItems.length > 2 ? (
      <ScrollStrip>{chipRow}</ScrollStrip>
    ) : (
      chipRow
    );

  return (
    <FilterBarContainer totalCount={totalCount} toggles={toggles}>
      <Flex w="full" gap={2} wrap="wrap">
        {features.versionSelect && (
          <Box asChild flex={1} minW={22}>
            <FilterSelect
              value={String(currentStoreVersion ?? latestVersion)}
              onValueChange={(newVersion) => {
                router.push({
                  pathname: router.pathname,
                  query: { ...router.query, version: newVersion },
                });
              }}
              options={versionsNonDisabledCollection}
              placeholder={t("filter.label.version")}
            />
          </Box>
        )}
        <Box asChild flex={1} minW={22}>
          <FilterSelect
            value={sortSelectValue}
            onValueChange={(val) =>
              onParamsChange({
                sortKey: val as FilterParamsFrontend["sortKey"],
              })
            }
            options={combinedSortOptions}
            placeholder={t("filter.label.sort")}
          />
        </Box>
        <Box asChild w={22.5} shrink={0}>
          <FilterSelect
            value={params.sortOrder || "desc"}
            onValueChange={(val) =>
              onParamsChange({ sortOrder: val as "asc" | "desc" })
            }
            options={sortOrderOptions.map((o) => ({
              ...o,
              label: t(`sort.${o.value}` as TranslationKey),
            }))}
            placeholder={t("filter.label.order")}
          />
        </Box>
      </Flex>

      <Flex w="full" gap={2} align="center">
        <FilterSearchInput
          value={params.search || ""}
          onChange={(val) => onParamsChange({ search: val })}
        />
        {features.selfCompare && (
          <Box position="relative" flex={1} h={9}>
            <Box asChild h={9}>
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
              />
            </Box>
          </Box>
        )}
        {features.bestVersion && (
          <Box position="relative" flex={1} h={9}>
            <Box asChild h={9}>
              <FilterSelect
                value={params.bestVersion || "all"}
                onValueChange={(val) =>
                  onParamsChange({
                    bestVersion: val === "all" ? undefined : val,
                  })
                }
                options={[
                  { label: t("filter.bestVersion.all"), value: "all" },
                  ...versionsNonDisabledCollection,
                ]}
                placeholder={t("filter.bestVersion")}
              />
            </Box>
          </Box>
        )}
        {features.selfCompare && features.compareResult && hasCompare && (
          <Box position="relative" flex={1} h={9}>
            <Box asChild h={9}>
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
              />
            </Box>
          </Box>
        )}
        <Box asChild position="relative" h={9} w={9} shrink={0}>
          <Button
            variant="outline"
            size="icon"
            onClick={onOpenAdvancedFilter}
            aria-label={
              advancedCount > 0
                ? `${t("filter.advancedFilter")} (${advancedCount})`
                : t("filter.advancedFilter")
            }
          >
            <SlidersHorizontal size={18} />
            <CountBadge count={advancedCount} />
          </Button>
        </Box>
      </Flex>

      {features.rivals && (
        <Flex gap={6} wrap="wrap" padT="md" rule="top">
          <FilterField label={t("filter.playState")}>
            <Flex align="center" gap={4}>
              <Flex as="label" align="center" gap={2} cursor="pointer" group>
                <Checkbox
                  checked={toCheckState(params.isMyPlayed)}
                  onCheckedChange={() =>
                    onParamsChange({
                      isMyPlayed: nextPlayState(params.isMyPlayed),
                    })
                  }
                />
                <Text hoverTone="default" textStyle="bodyStrong" tone="default">
                  {t("filter.myPlayed")}
                </Text>
              </Flex>
              <Flex as="label" align="center" gap={2} cursor="pointer" group>
                <Checkbox
                  checked={toCheckState(params.isRivalPlayed)}
                  onCheckedChange={() =>
                    onParamsChange({
                      isRivalPlayed: nextPlayState(params.isRivalPlayed),
                    })
                  }
                />
                <Text hoverTone="default" textStyle="bodyStrong" tone="default">
                  {t("filter.rivalPlayed")}
                </Text>
              </Flex>
            </Flex>
          </FilterField>
        </Flex>
      )}
    </FilterBarContainer>
  );
};

export default SongFilterBar;
