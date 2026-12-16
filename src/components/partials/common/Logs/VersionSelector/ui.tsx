"use client";

import { useRouter } from "next/router";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";

interface Props {
  version: string;
  groupedBy: string;
  granularity: string;
}

const LogFilterSection = ({ version, groupedBy, granularity }: Props) => {
  const router = useRouter();
  const { userId } = router.query;
  const { t } = useTranslation();

  const handleVersionChange = (nextVersion: string) => {
    if (!nextVersion) return;
    router.push(
      {
        pathname: `/users/${userId as string}/logs/${nextVersion}`,
        query: { groupedBy, granularity },
      },
      undefined,
      { shallow: true },
    );
  };

  const handleGroupChange = (nextGroup: string) => {
    router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, groupedBy: nextGroup },
      },
      undefined,
      { shallow: true },
    );
  };

  const handleGranularityChange = (nextGranularity: string) => {
    router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, granularity: nextGranularity },
      },
      undefined,
      { shallow: true },
    );
  };

  return (
    <DashCard padding="md" gap={4}>
      <Flex
        w="full"
        direction={{ base: "col", md: "row" }}
        align={{ base: "stretch", md: "end" }}
        gap={{ base: 4, md: 6 }}
      >
        <Box asChild minW={{ base: "full", md: 60 }}>
          <FilterField label={t("filter.label.version")} htmlFor="logs-version">
            <Select value={version} onValueChange={handleVersionChange}>
              <Box asChild h={9} tone="default">
                <SelectTrigger id="logs-version">
                  <SelectValue placeholder={t("logs.versionPlaceholder")} />
                </SelectTrigger>
              </Box>
              <Box asChild tone="default">
                <SelectContent>
                  {versionsNonDisabledCollection.map((v) => (
                    <SelectItem key={v.value} value={v.value}>
                      {v.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Box>
            </Select>
          </FilterField>
        </Box>

        <Box asChild flex={1} maxW={{ base: "full", md: 100 }}>
          <FilterField label={t("logs.groupBy.label")}>
            <Box asChild w="full">
              <Tabs value={groupedBy} onValueChange={handleGroupChange}>
                <AppTabsGroup
                  visual="flat"
                  tabs={[
                    {
                      value: "lastPlayed",
                      label: t("logs.groupBy.lastPlayed"),
                    },
                    { value: "createdAt", label: t("logs.groupBy.createdAt") },
                  ]}
                />
              </Tabs>
            </Box>
          </FilterField>
        </Box>
      </Flex>

      <FilterField label={t("logs.granularity.label")}>
        <Box asChild w="full">
          <Tabs value={granularity} onValueChange={handleGranularityChange}>
            <AppTabsGroup
              visual="flat"
              tabs={[
                { value: "day", label: t("logs.granularity.day") },
                { value: "week", label: t("logs.granularity.week") },
                { value: "month", label: t("logs.granularity.month") },
                { value: "version", label: t("logs.granularity.version") },
              ]}
            />
          </Tabs>
        </Box>
      </FilterField>
    </DashCard>
  );
};

export default LogFilterSection;
