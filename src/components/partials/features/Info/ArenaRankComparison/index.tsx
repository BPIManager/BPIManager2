import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useOfficialArena } from "@/hooks/siteStats/useOfficialArena";
import { getArenaClassColor } from "@/utils/arenaClass";
import { latestVersion, arenaDataVersion } from "@/constants/iidx/iidxVersions";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import type { ArenaRankEntry } from "@/types/siteStats";
import { AlertCircleIcon } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

function ArenaRankComparison({
  selfReported,
}: {
  selfReported: Record<string, ArenaRankEntry[]> | undefined;
}) {
  const selfReportedByVersion = selfReported ?? {};
  const { t } = useTranslation();
  const availableVersions = versionsNonDisabledCollection.filter((v) =>
    selfReportedByVersion[v.value]?.some((e) => e.count > 0),
  );
  const [version, setVersion] = useState<string>(
    selfReportedByVersion[arenaDataVersion]
      ? arenaDataVersion
      : (availableVersions[0]?.value ?? latestVersion),
  );

  const entries = selfReportedByVersion[version] ?? [];
  const { data: official, isLoading, isError } = useOfficialArena(version);

  const officialMap = new Map(
    (official?.distribution ?? []).map((e) => [e.rank, e.count]),
  );

  const maxOfficial = Math.max(
    ...(official?.distribution ?? []).map((e) => e.count),
    1,
  );

  return (
    <DashCard>
      <Box asChild mb={3}>
        <CardHeader
          title={t("siteInfo.arenaRank.title")}
          actions={
            <>
              <Select value={version} onValueChange={setVersion}>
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
                    {versionsNonDisabledCollection.map((v) => (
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

      {isError ? (
        <Text as="p" fontSize="xs" color="bpim-muted">
          {t("siteInfo.arenaCompare.notGenerated")}
        </Text>
      ) : (
        <Flex direction="col" gap={2}>
          <Grid cols="[48px_1fr_52px_52px_52px]" gapX={3} px={1}>
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
              {t("siteInfo.arenaCompare.rank")}
            </Text>
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted" />
            <Text
              textAlign="right"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              BPIM2
            </Text>
            <Text
              textAlign="right"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("siteInfo.arenaCompare.allPlayers")}
            </Text>
            <Text
              textAlign="right"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("siteInfo.arenaCompare.coverage")}
            </Text>
          </Grid>
          {entries.map((entry) => {
            const bpim2 = entry.count;
            const off = officialMap.get(entry.rank) ?? 0;
            const coverage = off > 0 ? (bpim2 / off) * 100 : null;
            const color = getArenaClassColor(entry.rank);
            const bpim2Pct =
              off > 0 ? (bpim2 / maxOfficial) * 100 : bpim2 > 0 ? 100 : 0;
            const offPct = (off / maxOfficial) * 100;

            return (
              <Grid
                key={entry.rank}
                cols="[48px_1fr_52px_52px_52px]"
                align="center"
                gapX={3}
              >
                <Flex
                  as="span"
                  inline
                  align="center"
                  justify="center"
                  rounded
                  px={1.5}
                  py={0.5}
                  fontSize="2xs"
                  fontWeight="black"
                  style={{
                    backgroundColor: color.bg,
                    color: color.text,
                    border: `1px solid ${color.border}`,
                  }}
                >
                  {entry.rank}
                </Flex>

                <Box
                  position="relative"
                  h={4}
                  overflow="hidden"
                  rounded="sm"
                  bg="bpim-surface-2"
                >
                  {!isLoading && off > 0 && (
                    <Box
                      position="absolute"
                      insetY={0}
                      left={0}
                      rounded="sm"
                      bg="bpim-muted/30"
                      style={{ width: `${offPct}%` }}
                    />
                  )}
                  {bpim2 > 0 && (
                    <Box
                      position="absolute"
                      insetY={0}
                      left={0}
                      rounded="sm"
                      transition="all"
                      duration={300}
                      style={{
                        width: `${bpim2Pct}%`,
                        backgroundColor: color.text + "99",
                      }}
                    />
                  )}
                </Box>

                <Text
                  textAlign="right"
                  fontFamily="mono"
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
                >
                  {bpim2.toLocaleString()}
                </Text>
                <Text
                  textAlign="right"
                  fontFamily="mono"
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-text"
                >
                  {off.toLocaleString()}
                </Text>
                <Text
                  textAlign="right"
                  fontFamily="mono"
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-muted"
                >
                  {isLoading
                    ? "..."
                    : coverage != null
                      ? `${coverage.toFixed(1)}%`
                      : "-"}
                </Text>
              </Grid>
            );
          })}
        </Flex>
      )}
      <Flex
        align="center"
        gap={2}
        rounded="lg"
        border
        borderColor="bpim-border"
        bg="bpim-surface"
        px={3}
        py={2}
        fontSize="xs"
        color="bpim-muted"
        mt={2}
      >
        <Box asChild shrink={0}>
          <AlertCircleIcon size={12} />
        </Box>
        <span>{t("siteInfo.arenaCompare.note")}</span>
      </Flex>
    </DashCard>
  );
}

export default ArenaRankComparison;
