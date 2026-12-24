"use client";

import { useEffect } from "react";
import { SectionLoader } from "@/components/ui/loading-spinner";
import TimelineList from "./TimelineList";
import {
  FilterCheckboxGroup,
  FilterDivider,
  FilterSearchInput,
  FilterSelect,
} from "@/components/partials/common/ListControls/FilterControls";
import { useUser } from "@/contexts/users/UserContext";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import { useTimelineFilter } from "@/hooks/social/useTimelineFilter";
import { useFollowLists } from "@/hooks/users/useFollowLists";
import { IidxDifficulty } from "@/types/iidx/difficulty";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import { useTranslation } from "@/hooks/common/useTranslation";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { versionTitles } from "@/constants/iidx/versionTitles";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

const MODES = ["all", "played", "overtaken"] as const;

const TimelineContainer = () => {
  const { t } = useTranslation();
  const { user, isLoading } = useUser();
  const {
    mode,
    setMode,
    version,
    setVersion,
    filterParams,
    updateParams,
    toggleLevel,
    toggleDifficulty,
    listId,
    setListId,
  } = useTimelineFilter();
  const { lists } = useFollowLists(user?.userId || false);

  // 選択中のリストが削除されたらフィルタを「すべて」に戻す（listId を保持すると存在しないリストへの絞り込みが送られ続けるため）。
  useEffect(() => {
    if (listId != null && !lists.some((l) => l.id === listId)) {
      setListId(null);
    }
  }, [listId, lists, setListId]);

  if (isLoading) {
    return (
      <Box asChild h={64} w="full">
        <SectionLoader />
      </Box>
    );
  }

  if (!user) {
    return <LoginRequiredCard />;
  }

  return (
    <>
      <PageHeader
        title={t("page.timeline.title")}
        description={t("page.timeline.desc")}
      />
      <PageContainer>
        <Flex direction="col" gap={3}>
          <Flex direction="col" gap={2}>
            <SegmentedControl
              fullWidth
              label={t("timeline.mode.label")}
              value={mode}
              onChange={setMode}
              options={MODES.map((m) => ({
                value: m,
                label: t(`timeline.mode.${m}`),
              }))}
            />
            <Grid cols={lists.length > 0 ? 2 : 1} gap={2}>
              <FilterSelect
                label={t("timeline.version.label")}
                value={version}
                onValueChange={setVersion}
                options={versionTitles
                  .filter((v) => !v.disabled)
                  .map((v) => ({ value: v.num, label: v.title }))}
              />
              {lists.length > 0 && (
                <FilterSelect
                  label={t("timeline.list.label")}
                  value={listId === null ? "all" : String(listId)}
                  onValueChange={(v) =>
                    setListId(v === "all" ? null : Number(v))
                  }
                  options={[
                    {
                      value: "all",
                      label: `${t("timeline.list.label")}: ${t("timeline.list.all")}`,
                    },
                    ...lists.map((l) => ({
                      value: String(l.id),
                      label: l.name,
                    })),
                  ]}
                />
              )}
            </Grid>
            <Flex>
              <FilterSearchInput
                value={filterParams.search || ""}
                onChange={(search: string) => updateParams({ search })}
                placeholder={t("timeline.search.placeholder")}
              />
            </Flex>
            <Flex align="center" gap={4} minH={8}>
              <FilterCheckboxGroup
                inline
                label={t("filter.label.level")}
                items={[11, 12]}
                selected={filterParams.levels || []}
                onToggle={(lv: number) => toggleLevel(lv)}
                getLabel={(lv: number) => `☆${lv}`}
              />
              <FilterDivider />
              <FilterCheckboxGroup
                inline
                label={t("filter.label.difficulty")}
                items={IIDX_DIFFICULTIES}
                selected={filterParams.difficulties || []}
                onToggle={(diff: string) =>
                  toggleDifficulty(diff as IidxDifficulty)
                }
                getLabel={(diff: string) => diff[0]}
              />
            </Flex>
          </Flex>

          <TimelineList
            mode={mode}
            params={filterParams}
            version={version}
            listId={listId}
          />
        </Flex>
      </PageContainer>
    </>
  );
};

export default TimelineContainer;
