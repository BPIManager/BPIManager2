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
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import { Button } from "@/components/ui/button";
import LoginDialog from "@/components/partials/modal/LoginDialog";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
  const [isLoginOpen, setIsLoginOpen] = useState(false);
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
    <Flex w="full" direction="col" gap={8}>
      {!userId && (
        <>
          <Box
            as="section"
            mb={8}
            rounded="xl"
            bg="bpim-surface"
            p={6}
            shadow="sm"
            border
            borderColor="bpim-border"
          >
            <Text
              as="h2"
              mb={4}
              fontSize="xl"
              fontWeight="bold"
              color="bpim-text"
            >
              {t("aaaTable.whatIsThis")}
            </Text>
            <Text as="p" fontSize="sm" leading="relaxed" color="bpim-muted">
              {t("aaaTable.whatDesc1")}
            </Text>
            <Text as="p" mt={2} fontSize="sm" color="bpim-text">
              {t("aaaTable.whatDesc2")}
            </Text>
            <Box
              asChild
              mt={4}
              rounded="full"
              fontWeight="bold"
              h={9}
              bg="bpim-primary"
              color="bpim-bg"
              _hover={{ bg: "bpim-primary/80" }}
            >
              <Button onClick={() => setIsLoginOpen(true)}>
                {t("aaaTable.loginBtn")}
              </Button>
            </Box>
            <LoginDialog
              isOpen={isLoginOpen}
              onClose={() => setIsLoginOpen(false)}
            />
          </Box>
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
        <Box asChild h={64}>
          <SectionLoader size="xl" />
        </Box>
      ) : (
        <Flex direction="col" gap={12}>
          {Object.keys(filteredGroupedData)
            .sort((a, b) => Number(b) - Number(a))
            .map((bpiKey) => (
              <Flex as="section" key={bpiKey} direction="col" gap={4}>
                <Box borderB borderColor="bpim-border" pb={1}>
                  <Text
                    as="h3"
                    fontSize="xs"
                    fontWeight="bold"
                    color="bpim-muted"
                  >
                    BPI {bpiKey} ~ {Number(bpiKey) + 10}
                  </Text>
                </Box>

                <Grid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} gap={2}>
                  {filteredGroupedData[Number(bpiKey)].map((item) => (
                    <AAAGridItem
                      key={item.songId}
                      item={item}
                      goal={goal}
                      cardDisplay={cardDisplay}
                    />
                  ))}
                </Grid>
              </Flex>
            ))}
        </Flex>
      )}
    </Flex>
  );

  return (
    <>
      {isSelf ? (
        <>
          <PageHeader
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
