"use client";

import { useRouter } from "next/router";
import SelectControl from "@/components/ui/complex/filter/select-control";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack } from "@/components/ui/complex/layout/layout";
import SegmentedControl from "@/components/ui/complex/filter/segmented-control";
import FilterField from "@/components/ui/complex/filter/filter-field";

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
    <Stack gap="xl" align="stretch" fullWidth>
      <Stack
        gap="xl"
        align="stretch"
        fullWidth
        rowAt="md"
        rowAlign="end"
        mdGap="3xl"
      >
        <div className="min-w-0 md:min-w-60">
          <FilterField label={t("filter.version")}>
            <SelectControl
              label={t("filter.version")}
              value={version}
              onValueChange={handleVersionChange}
              placeholder={t("filter.versionPlaceholder")}
              options={versionsNonDisabledCollection}
              tone="background"
              className="w-full"
            />
          </FilterField>
        </div>
        <FilterField label={t("filter.groupBy")}>
          <SegmentedControl
            label={t("filter.groupBy")}
            value={groupedBy}
            onValueChange={handleGroupChange}
            options={[
              { value: "lastPlayed", label: t("logs.groupBy.lastPlayed") },
              { value: "createdAt", label: t("logs.groupBy.createdAt") },
            ]}
          />
        </FilterField>
      </Stack>

      <FilterField label={t("filter.granularity")}>
        <SegmentedControl
          label={t("filter.granularity")}
          value={granularity}
          onValueChange={handleGranularityChange}
          options={[
            { value: "day", label: t("filter.granularity.day") },
            { value: "week", label: t("filter.granularity.week") },
            { value: "month", label: t("filter.granularity.month") },
            { value: "version", label: t("logs.granularity.version") },
          ]}
        />
      </FilterField>
    </Stack>
  );
};

export default LogFilterSection;
