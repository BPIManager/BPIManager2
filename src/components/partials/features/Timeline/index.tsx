"use client";

import { useEffect } from "react";
import {
  Activity,
  ListChecks,
  LucideIcon,
  Swords,
  UserCheck,
  Users,
} from "lucide-react";
import { SectionLoader } from "@/components/ui/loading-spinner";
import TimelineList from "./TimelineList";
import {
  FilterCheckboxGroup,
  FilterSearchInput,
} from "@/components/partials/common/ListControls/FilterControls";
import { useUser } from "@/contexts/users/UserContext";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTimelineFilter } from "@/hooks/social/useTimelineFilter";
import { useFollowLists } from "@/hooks/users/useFollowLists";
import { IidxDifficulty } from "@/types/iidx/difficulty";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { ChartNoAxesGantt as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { useTranslation } from "@/hooks/common/useTranslation";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { versionTitles } from "@/constants/iidx/versionTitles";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Text from "@/components/ui/complex/typography/text";
import { Grid, Stack } from "@/components/ui/complex/layout/layout";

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
    return <SectionLoader className="h-64 w-full" />;
  }

  if (!user) {
    return <LoginRequiredCard />;
  }

  return (
    <>
      <PageHeading
        icon={PageHeadingIcon}
        title={t("page.timeline.title")}
        description={t("page.timeline.desc")}
      />
      <PageContainer>
        <Grid
          lgTemplateColumns="sidebar-260"
          gap="4xl"
          align="start"
          columns={1}
        >
          <aside className="lg:sticky lg:top-20 z-10">
            <Stack
              background="background-soft"
              backdropBlur="sm"
              gap="3xl"
              radius="card"
              border="default"
              padding="xl"
            >
              <Stack gap="xs">
                <FilterHeader label={t("timeline.version.label")} />
                <Select value={version} onValueChange={setVersion}>
                  <SelectTrigger className="h-8 text-xs w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {versionTitles
                      .filter((v) => !v.disabled)
                      .map((v) => (
                        <SelectItem
                          key={v.num}
                          value={v.num}
                          className="text-xs"
                        >
                          {v.title}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </Stack>

              {lists.length > 0 && (
                <Stack gap="xs">
                  <FilterHeader label={t("timeline.list.label")} />
                  <MenuButton
                    isActive={listId === null}
                    icon={Users}
                    label={t("timeline.list.all")}
                    onClick={() => setListId(null)}
                  />
                  {lists.map((list) => (
                    <MenuButton
                      key={list.id}
                      isActive={listId === list.id}
                      icon={ListChecks}
                      label={list.name}
                      onClick={() => setListId(list.id)}
                    />
                  ))}
                </Stack>
              )}

              <Stack gap="xs">
                <FilterHeader label={t("timeline.mode.label")} />
                <MenuButton
                  isActive={mode === "all"}
                  icon={Activity}
                  label={t("timeline.mode.all")}
                  onClick={() => setMode("all")}
                />
                <MenuButton
                  isActive={mode === "played"}
                  icon={UserCheck}
                  label={t("timeline.mode.played")}
                  onClick={() => setMode("played")}
                />
                <MenuButton
                  isActive={mode === "overtaken"}
                  icon={Swords}
                  label={t("timeline.mode.overtaken")}
                  activeVariant="destructive"
                  onClick={() => setMode("overtaken")}
                />
              </Stack>

              <FilterCheckboxGroup
                label="LEVEL"
                items={[11, 12]}
                selected={filterParams.levels || []}
                onToggle={(lv: number) => toggleLevel(lv)}
                getLabel={(lv: number) => `☆${lv}`}
              />

              <FilterCheckboxGroup
                label="DIFFICULTY"
                items={IIDX_DIFFICULTIES}
                selected={filterParams.difficulties || []}
                onToggle={(diff: string) =>
                  toggleDifficulty(diff as IidxDifficulty)
                }
                getLabel={(diff: string) => diff[0]}
              />
            </Stack>
          </aside>

          <Stack gap="xl" minWidth="0">
            <div className="rounded-xl border border-bpim-border bg-bpim-bg p-2">
              <FilterSearchInput
                value={filterParams.search || ""}
                onChange={(search: string) => updateParams({ search })}
                placeholder={t("timeline.search.placeholder")}
              />
            </div>

            <TimelineList
              mode={mode}
              params={filterParams}
              version={version}
              listId={listId}
            />
          </Stack>
        </Grid>
      </PageContainer>
    </>
  );
};

const FilterHeader = ({ label }: { label: string }) => (
  <Text paddingX="xs" variant="eyebrow" marginBottom="xs">
    {label}
  </Text>
);

const MenuButton = ({
  isActive,
  icon: Icon,
  label,
  onClick,
  activeVariant = "secondary",
}: {
  isActive: boolean;
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  activeVariant?: "secondary" | "destructive";
}) => (
  <Button
    variant={isActive ? activeVariant : "ghost"}
    size="sm"
    onClick={onClick}
    fullWidth={true}
    justify={"start"}
    gap={"lg"}
    paddingX={"lg"}
    transition={"all"}
    textWeight={!isActive ? "bold" : isActive ? "bold" : undefined}
    shadow={isActive ? "sm" : undefined}
    foreground={!isActive ? "muted" : undefined}
    hoverBackground={!isActive ? "overlay-muted" : undefined}
    hoverForeground={!isActive ? "text" : undefined}
  >
    <Icon className={cn("h-4 w-4", isActive ? "" : "opacity-70")} />
    <Text variant="inherit" size="xs">
      {label}
    </Text>
  </Button>
);

export default TimelineContainer;
