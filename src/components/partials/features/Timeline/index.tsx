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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
        <Grid cols={{ base: 1, lg: "[260px_1fr]" }} gap={8} align="start">
          <Box as="aside" position={{ lg: "sticky" }} top={{ lg: 20 }} z={10}>
            <Flex asChild direction="col" gap={6} p={4}>
              <DashCard>
                <Flex direction="col" gap={1}>
                  <FilterHeader label={t("timeline.version.label")} />
                  <Select value={version} onValueChange={setVersion}>
                    <Box asChild h={8} fontSize="xs" w="full">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </Box>
                    <SelectContent>
                      {versionTitles
                        .filter((v) => !v.disabled)
                        .map((v) => (
                          <Box asChild key={v.num} fontSize="xs">
                            <SelectItem value={v.num}>{v.title}</SelectItem>
                          </Box>
                        ))}
                    </SelectContent>
                  </Select>
                </Flex>

                {lists.length > 0 && (
                  <Flex direction="col" gap={1}>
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
                  </Flex>
                )}

                <Flex direction="col" gap={1}>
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
                </Flex>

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
              </DashCard>
            </Flex>
          </Box>

          <Flex direction="col" gap={4} minW={0}>
            <Box
              rounded="xl"
              border
              borderColor="bpim-border"
              bg="bpim-bg"
              p={2}
            >
              <FilterSearchInput
                value={filterParams.search || ""}
                onChange={(search: string) => updateParams({ search })}
                placeholder={t("timeline.search.placeholder")}
              />
            </Box>

            <TimelineList
              mode={mode}
              params={filterParams}
              version={version}
              listId={listId}
            />
          </Flex>
        </Grid>
      </PageContainer>
    </>
  );
};

const FilterHeader = ({ label }: { label: string }) => (
  <Text mb={1} px={1} fontSize="2xs" fontWeight="bold" color="bpim-muted">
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
  <Box
    asChild
    w="full"
    justify="start"
    gap={3}
    px={3}
    transition="all"
    fontWeight="bold"
    shadow={isActive ? "sm" : undefined}
    color={isActive ? undefined : "bpim-muted"}
    _hover={{
      bg: isActive ? undefined : "bpim-overlay/50",
      color: isActive ? undefined : "bpim-text",
    }}
  >
    <Button
      variant={isActive ? activeVariant : "ghost"}
      size="sm"
      onClick={onClick}
    >
      <Box asChild h={4} w={4} opacity={isActive ? undefined : 70}>
        <Icon />
      </Box>
      <Text fontSize="xs">{label}</Text>
    </Button>
  </Box>
);

export default TimelineContainer;
