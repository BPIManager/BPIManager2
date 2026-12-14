"use client";

import { useState, useMemo } from "react";
import { SectionLoader } from "@/components/ui/loading-spinner";
import { useAAATable } from "@/hooks/metrics/useAAATable";
import {
  GroupingMode,
  GoalType,
  AAATableItem,
  CustomGoalConfig,
  CardDisplay,
} from "@/types/metrics/aaa";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import AAATableFilter from "@/components/partials/common/Metrics/AAATable/selector";
import AAAGridItem from "@/components/partials/common/Metrics/AAATable/table";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { Table as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Grid } from "@/components/ui/complex/layout/layout";

interface AAATableContentProps {
  userId: string | undefined;
  defaultVersion?: string;
  isSelf?: boolean;
}

const AAATableContent = ({
  userId,
  defaultVersion = latestVersion,
  isSelf = true,
}: AAATableContentProps) => {
  const { t } = useTranslation();
  const [version, setVersion] = useState(defaultVersion);
  const [level, setLevel] = useState(12);
  const [goal, setGoal] = useState<GoalType>("aaa");
  const [groupingMode, setGroupingMode] = useState<GroupingMode>("target");
  const [showAbove, setShowAbove] = useState(true);
  const [showBelow, setShowBelow] = useState(true);
  const [maxDiffFilter, setMaxDiffFilter] = useState<number | undefined>(
    undefined,
  );
  const [cardDisplay, setCardDisplay] = useState<CardDisplay>("bpi");
  const [radarCategories, setRadarCategories] = useState<string[]>([]);
  const [customGoal, setCustomGoal] = useState<CustomGoalConfig | null>(() => {
    try {
      const raw = localStorage.getItem("bpim2_aaa_custom_goal");
      return raw ? (JSON.parse(raw) as CustomGoalConfig) : null;
    } catch {
      return null;
    }
  });

  const handleCustomGoalChange = (config: CustomGoalConfig) => {
    setCustomGoal(config);
    localStorage.setItem("bpim2_aaa_custom_goal", JSON.stringify(config));
  };

  const customGoalRatio =
    goal === "custom" && customGoal ? customGoal.ratio : undefined;
  const customGoalOffset =
    goal === "custom" && customGoal?.type === "djRank"
      ? customGoal.offset
      : undefined;

  const { groupedData, isLoading, isError } = useAAATable(
    userId,
    version,
    level,
    goal,
    groupingMode,
    customGoalRatio,
    customGoalOffset,
  );

  const filteredGroupedData = useMemo((): Record<number, AAATableItem[]> => {
    const entries = Object.entries(groupedData).reduce<
      Record<number, AAATableItem[]>
    >((acc, [key, items]) => {
      const filtered = items.filter((item) => {
        const diff =
          goal === "custom"
            ? (item.targets.custom?.diff ?? 0)
            : item.targets[goal].diff;
        const isAbove = diff >= 0;
        if (isAbove && !showAbove) return false;
        if (!isAbove && !showBelow) return false;
        if (maxDiffFilter !== undefined && (isAbove || diff < -maxDiffFilter))
          return false;
        if (
          radarCategories.length > 0 &&
          (!item.radarTop || !radarCategories.includes(item.radarTop))
        )
          return false;
        return true;
      });
      if (filtered.length > 0) acc[Number(key)] = filtered;
      return acc;
    }, {});
    return entries;
  }, [groupedData, goal, showAbove, showBelow, maxDiffFilter, radarCategories]);

  if (isError) {
    return <FetchErrorState error={isError} />;
  }

  const body = (
    <Stack gap="4xl" fullWidth>
      {!userId && (
        <>
          <section className="mb-8 rounded-xl bg-bpim-surface p-6 shadow-sm border border-bpim-border">
            <Text
              variant="inherit"
              as="h2"
              size="xl"
              weight="bold"
              color="text"
              marginBottom="xl"
            >
              {t("aaaTable.whatIsThis")}
            </Text>
            <Text as="p" variant="muted" leading="relaxed">
              {t("aaaTable.whatDesc1")}
            </Text>
            <Text as="p" variant="body" marginTop="md">
              {t("aaaTable.whatDesc2")}
            </Text>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="primary"
                  marginTop={"xl"}
                  textWeight={"bold"}
                  height={"9"}
                >
                  {t("aaaTable.loginBtn")}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md border-none bg-transparent p-0 shadow-none outline-none">
                <LoginRequiredCard isModal />
              </DialogContent>
            </Dialog>
          </section>
        </>
      )}
      <AAATableFilter
        version={{ value: version, onChange: setVersion }}
        level={{ value: level, onChange: setLevel }}
        goal={{
          value: goal,
          onChange: setGoal,
          custom: customGoal,
          onCustomChange: handleCustomGoalChange,
        }}
        grouping={{ value: groupingMode, onChange: setGroupingMode }}
        achievement={{
          showAbove,
          onShowAboveChange: setShowAbove,
          showBelow,
          onShowBelowChange: setShowBelow,
        }}
        distToGoal={{
          maxDiffFilter,
          onMaxDiffFilterChange: setMaxDiffFilter,
        }}
        cardDisplay={{ value: cardDisplay, onChange: setCardDisplay }}
        radar={{ value: radarCategories, onChange: setRadarCategories }}
      />

      {isLoading ? (
        <SectionLoader className="h-64" size="xl" />
      ) : (
        <Stack gap="6xl">
          {Object.keys(filteredGroupedData)
            .sort((a, b) => Number(b) - Number(a))
            .map((bpiKey) => (
              <Stack asChild gap="xl">
                <section key={bpiKey}>
                  <div className="border-b border-bpim-border pb-1">
                    <Text
                      as="h3"
                      variant="inherit"
                      size="10px"
                      weight="black"
                      tracking="display"
                      color="muted"
                      transform="uppercase"
                    >
                      BPI {bpiKey} ~ {Number(bpiKey) + 10}
                    </Text>
                  </div>

                  <Grid
                    gap="md"
                    columns={2}
                    smColumns={3}
                    mdColumns={4}
                    lgColumns={5}
                  >
                    {filteredGroupedData[Number(bpiKey)].map((item) => (
                      <AAAGridItem
                        key={item.songId}
                        item={item}
                        goal={goal}
                        cardDisplay={cardDisplay}
                      />
                    ))}
                  </Grid>
                </section>
              </Stack>
            ))}
        </Stack>
      )}
    </Stack>
  );

  return (
    <>
      {isSelf ? (
        <>
          <PageHeading
            icon={PageHeadingIcon}
            title={t("aaaTable.title")}
            description={t("aaaTable.description")}
          />

          <PageContainer>{body}</PageContainer>
        </>
      ) : (
        body
      )}
    </>
  );
};

export default AAATableContent;
