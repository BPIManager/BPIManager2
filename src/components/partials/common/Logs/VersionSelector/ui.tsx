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
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex w="full" direction="col" align="stretch" gap={4}>
      <Flex
        w="full"
        direction={{ base: "col", md: "row" }}
        align={{ base: "stretch", md: "end" }}
        gap={{ base: 4, md: 6 }}
      >
        <Flex direction="col" gap={1.5} minW={{ base: "full", md: 60 }}>
          <Text as="label" fontSize="2xs" fontWeight="bold" color="bpim-muted">
            Version
          </Text>
          <Select value={version} onValueChange={handleVersionChange}>
            <Box
              asChild
              h={9}
              borderColor="bpim-border"
              bg="bpim-bg"
              color="bpim-text"
              _focus={{ ringColor: "blue-500" }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("logs.versionPlaceholder")} />
              </SelectTrigger>
            </Box>
            <Box
              asChild
              borderColor="bpim-border"
              bg="bpim-bg"
              color="bpim-text"
            >
              <SelectContent>
                {versionsNonDisabledCollection.map((v) => (
                  <SelectItem key={v.value} value={v.value}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Box>
          </Select>
        </Flex>

        <Flex
          flex={1}
          direction="col"
          gap={1.5}
          maxW={{ base: "full", md: 100 }}
        >
          <Text as="label" fontSize="2xs" fontWeight="bold" color="bpim-muted">
            Group By
          </Text>
          <Box asChild w="full">
            <Tabs value={groupedBy} onValueChange={handleGroupChange}>
              <AppTabsGroup
                visual="flat"
                tabs={[
                  { value: "lastPlayed", label: t("logs.groupBy.lastPlayed") },
                  { value: "createdAt", label: t("logs.groupBy.createdAt") },
                ]}
              />
            </Tabs>
          </Box>
        </Flex>
      </Flex>

      <Flex direction="col" gap={1.5}>
        <Text as="label" fontSize="2xs" fontWeight="bold" color="bpim-muted">
          {t("logs.granularity.label")}
        </Text>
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
      </Flex>
    </Flex>
  );
};

export default LogFilterSection;
