"use client";

import { useRouter } from "next/router";
import { getGranularityOptions } from "@/components/ui/complex/filter/filter-labels";
import SelectControl from "@/components/ui/complex/filter/select-control";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid, Stack } from "@/components/ui/complex/layout/layout";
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
      <Grid gap="xl" mdGap="3xl" align="start" columns={1} mdColumns={2} className="md:max-w-lg">
        <FilterField label={t("filter.version")}>
          <SelectControl
            label={t("filter.version")}
            value={version}
            onValueChange={handleVersionChange}
            placeholder={t("filter.versionPlaceholder")}
            options={versionsNonDisabledCollection}
            className="w-full"
          />
        </FilterField>
        <FilterField label={t("filter.groupBy")}>
          <SegmentedControl
            fullWidth
            label={t("filter.groupBy")}
            value={groupedBy}
            onValueChange={handleGroupChange}
            options={[
              { value: "lastPlayed", label: t("logs.groupBy.lastPlayed") },
              { value: "createdAt", label: t("logs.groupBy.createdAt") },
            ]}
          />
        </FilterField>
      </Grid>

      <FilterField label={t("filter.granularity")}>
        <SegmentedControl
          label={t("filter.granularity")}
          value={granularity}
          onValueChange={handleGranularityChange}
          options={[
            ...getGranularityOptions(t),
            { value: "version", label: t("logs.granularity.version") },
          ]}
        />
      </FilterField>
    </Stack>
  );
};

export default LogFilterSection;
