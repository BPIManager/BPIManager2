import { useState } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { latestVersion, arenaDataVersion } from "@/constants/iidx/iidxVersions";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import type { AreaEntry } from "@/types/siteStats";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const PAGE_SIZE = 10;

function AreaDistributionTable({
  data,
}: {
  data: Record<string, AreaEntry[]> | undefined;
}) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const { t, tFormat } = useTranslation();
  const areaByVersion = data ?? {};
  const availableVersions = versionsNonDisabledCollection.filter((v) =>
    areaByVersion[v.value]?.some((e) => e.count > 0),
  );
  const [version, setVersion] = useState<string>(
    areaByVersion[arenaDataVersion]
      ? arenaDataVersion
      : (availableVersions[0]?.value ?? latestVersion),
  );

  const entries = areaByVersion[version] ?? [];
  const visible = entries.slice(0, visibleCount);
  const hasMore = visibleCount < entries.length;
  const max = entries[0]?.count ?? 1;

  return (
    <DashCard>
      <Box asChild mb={3}>
        <CardHeader
          title={t("siteInfo.areaDist.title")}
          actions={
            <>
              <Select
                value={version}
                onValueChange={(v) => {
                  setVersion(v);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                <Box
                  asChild
                  h={7}
                  w={28}
                  borderColor="bpim-border"
                  bg="bpim-surface-2/60"
                  fontSize="xs"
                  _hover={{ bg: "bpim-overlay" }}
                  _focus={{ ring: 0 }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </Box>
                <Box asChild borderColor="bpim-border" bg="bpim-bg">
                  <SelectContent>
                    {availableVersions.map((v) => (
                      <Box asChild key={v.value} fontSize="xs">
                        <SelectItem value={v.value}>{v.label}</SelectItem>
                      </Box>
                    ))}
                  </SelectContent>
                </Box>
              </Select>
            </>
          }
        />
      </Box>

      <Flex direction="col" gap={1.5}>
        {visible.map((entry, i) => (
          <Flex key={entry.area} align="center" gap={3}>
            <Text
              w={5}
              shrink={0}
              textAlign="right"
              fontFamily="mono"
              fontSize="2xs"
              color="bpim-muted"
            >
              {i + 1}
            </Text>
            <Text w={24} shrink={0} truncate fontSize="xs" color="bpim-text">
              {entry.area}
            </Text>
            <Flex flex={1} align="center" gap={2}>
              <Box
                position="relative"
                h={2}
                flex={1}
                overflow="hidden"
                rounded="full"
                bg="bpim-surface-2"
              >
                <Box
                  position="absolute"
                  insetY={0}
                  left={0}
                  rounded="full"
                  bg="bpim-primary"
                  style={{ width: `${(entry.count / max) * 100}%` }}
                />
              </Box>
              <Text
                w={10}
                shrink={0}
                textAlign="right"
                fontFamily="mono"
                fontSize="xs"
                fontWeight="bold"
                color="bpim-text"
              >
                {entry.count.toLocaleString()}
              </Text>
            </Flex>
          </Flex>
        ))}
      </Flex>

      {hasMore && (
        <Box
          asChild
          mt={3}
          w="full"
          fontSize="xs"
          color="bpim-muted"
          _hover={{ color: "bpim-text" }}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          >
            {tFormat("siteInfo.areaDist.showMore", {
              count: entries.length - visibleCount,
            })}
          </Button>
        </Box>
      )}
    </DashCard>
  );
}

export default AreaDistributionTable;
