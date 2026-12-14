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
import { AppTabsGroup } from "@/components/ui/complex/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack } from "@/components/ui/complex/layout/layout";
import SegmentedControl from "@/components/ui/complex/filter/segmented-control";
import Text from "@/components/ui/complex/typography/text";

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
        <Stack mdMinWidth="60" gap="sm" minWidth="full">
          <Text
            as="label"
            variant="muted-strong-small"
          >
            Version
          </Text>
          <Select value={version} onValueChange={handleVersionChange}>
            <SelectTrigger className="h-9 border-bpim-border bg-bpim-bg text-bpim-text focus:ring-blue-500">
              <SelectValue placeholder={t("logs.versionPlaceholder")} />
            </SelectTrigger>
            <SelectContent className="border-bpim-border bg-bpim-bg text-bpim-text">
              {versionsNonDisabledCollection.map((v) => (
                <SelectItem key={v.value} value={v.value}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack>

        <Stack maxWidth="full" mdMaxWidth="100" gap="sm" grow>
          <Text
            as="label"
            variant="muted-strong-small"
          >
            Group By
          </Text>
          <Tabs
            value={groupedBy}
            onValueChange={handleGroupChange}
            className="w-full"
          >
            <AppTabsGroup
              visual="flat"
              tabs={[
                { value: "lastPlayed", label: t("logs.groupBy.lastPlayed") },
                { value: "createdAt", label: t("logs.groupBy.createdAt") },
              ]}
            />
          </Tabs>
        </Stack>
      </Stack>

      <Stack gap="sm">
        <Text
          as="label"
          variant="muted-strong-small"
        >
          {t("logs.granularity.label")}
        </Text>
        <SegmentedControl
          label={t("logs.granularity.label")}
          value={granularity}
          onValueChange={handleGranularityChange}
          options={[
            { value: "day", label: t("logs.granularity.day") },
            { value: "week", label: t("logs.granularity.week") },
            { value: "month", label: t("logs.granularity.month") },
            { value: "version", label: t("logs.granularity.version") },
          ]}
        />
      </Stack>
    </Stack>
  );
};

export default LogFilterSection;
