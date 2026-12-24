"use client";

import { useRouter } from "next/router";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
    <Flex wrap="wrap" align="end" gapX={3} gapY={3}>
      <Box asChild flex={1} minW={36} maxW={{ sm: 60 }}>
        <FilterField label={t("filter.label.version")} htmlFor="logs-version">
          <Select value={version} onValueChange={handleVersionChange}>
            <Box asChild w="full" textStyle="bodyStrong">
              <SelectTrigger id="logs-version" size="lg">
                <SelectValue placeholder={t("logs.versionPlaceholder")} />
              </SelectTrigger>
            </Box>
            <SelectContent>
              {versionsNonDisabledCollection.map((v) => (
                <SelectItem key={v.value} value={v.value}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>
      </Box>

      <Box asChild flex={1} minW={36} maxW={{ sm: 60 }}>
        <FilterField label={t("logs.groupBy.label")} htmlFor="logs-group-by">
          <Select value={groupedBy} onValueChange={handleGroupChange}>
            <Box asChild w="full" textStyle="bodyStrong">
              <SelectTrigger id="logs-group-by" size="lg">
                <SelectValue />
              </SelectTrigger>
            </Box>
            <SelectContent>
              <SelectItem value="lastPlayed">
                {t("logs.groupBy.lastPlayed")}
              </SelectItem>
              <SelectItem value="createdAt">
                {t("logs.groupBy.createdAt")}
              </SelectItem>
            </SelectContent>
          </Select>
        </FilterField>
      </Box>

      <Box w={{ base: "full", sm: 72 }}>
        <SegmentedControl
          fullWidth
          label={t("logs.granularity.label")}
          value={granularity}
          onChange={handleGranularityChange}
          options={[
            { value: "day", label: t("logs.granularity.day") },
            { value: "week", label: t("logs.granularity.week") },
            { value: "month", label: t("logs.granularity.month") },
            { value: "version", label: t("logs.granularity.version") },
          ]}
        />
      </Box>
    </Flex>
  );
};

export default LogFilterSection;
