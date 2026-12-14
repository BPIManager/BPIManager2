import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useOfficialArena } from "@/hooks/siteStats/useOfficialArena";
import { getArenaClassColor } from "@/utils/arenaClass";
import { latestVersion, arenaDataVersion } from "@/constants/iidx/iidxVersions";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import type { ArenaRankEntry } from "@/types/siteStats";
import { AlertCircleIcon } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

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
    <DashboardCard>
      <Inline gap="none" align="center" justify="between" marginBottom="lg">
        <Text as="h3" variant="section-eyebrow">
          {t("siteInfo.arenaRank.title")}
        </Text>
        <Select value={version} onValueChange={setVersion}>
          <SelectTrigger className="h-7 w-28 border-bpim-border bg-bpim-surface-2/60 text-xs hover:bg-bpim-overlay focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-bpim-border bg-bpim-bg">
            {versionsNonDisabledCollection.map((v) => (
              <SelectItem key={v.value} value={v.value} className="text-xs">
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Inline>

      {isError ? (
        <Text as="p" variant="supporting">
          {t("siteInfo.arenaCompare.notGenerated")}
        </Text>
      ) : (
        <Stack gap="md">
          <Grid templateColumns="arena-rank" gapX="lg" paddingX="xs">
            <Text
              variant="inherit"
              size="8px"
              weight="bold"
              color="muted"
              transform="uppercase"
            >
              {t("siteInfo.arenaCompare.rank")}
            </Text>
            <Text
              variant="inherit"
              size="9px"
              weight="bold"
              color="muted"
              transform="uppercase"
            />
            <Text
              variant="inherit"
              size="8px"
              weight="bold"
              color="muted"
              align="right"
              transform="uppercase"
            >
              BPIM2
            </Text>
            <Text
              variant="inherit"
              size="8px"
              weight="bold"
              color="muted"
              align="right"
              transform="uppercase"
            >
              {t("siteInfo.arenaCompare.allPlayers")}
            </Text>
            <Text
              variant="inherit"
              size="8px"
              weight="bold"
              color="muted"
              align="right"
              transform="uppercase"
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
                templateColumns="arena-rank"
                gapX="lg"
                align="center"
              >
                <Inline
                  asChild
                  inline
                  align="center"
                  justify="center"
                  paddingX="sm"
                  paddingY="micro"
                >
                  <Text
                    className="rounded"
                    style={{
                      backgroundColor: color.bg,
                      color: color.text,
                      border: `1px solid ${color.border}`,
                    }}
                    variant="inherit"
                    size="10px"
                    weight="black"
                  >
                    {entry.rank}
                  </Text>
                </Inline>

                <div className="relative h-4 overflow-hidden rounded-sm bg-bpim-surface-2">
                  {!isLoading && off > 0 && (
                    <div
                      className="absolute inset-y-0 left-0 rounded-sm bg-bpim-muted/30"
                      style={{ width: `${offPct}%` }}
                    />
                  )}
                  {bpim2 > 0 && (
                    <div
                      className="absolute inset-y-0 left-0 rounded-sm transition-all duration-300"
                      style={{
                        width: `${bpim2Pct}%`,
                        backgroundColor: color.text + "99",
                      }}
                    />
                  )}
                </div>

                <Text variant="strong-small" align="right" family="mono">
                  {bpim2.toLocaleString()}
                </Text>
                <Text variant="strong-small" align="right" family="mono">
                  {off.toLocaleString()}
                </Text>
                <Text variant="muted-strong-small" align="right" family="mono">
                  {isLoading
                    ? "..."
                    : coverage != null
                      ? `${coverage.toFixed(1)}%`
                      : "-"}
                </Text>
              </Grid>
            );
          })}
        </Stack>
      )}
      <Inline
        asChild
        align="center"
        gap="md"
        radius="lg"
        border="default"
        surface="base"
        paddingX="lg"
        paddingY="md"
      >
        <Text as="div" variant="supporting" marginTop="md">
          <AlertCircleIcon size={12} className="shrink-0" />
          <span>{t("siteInfo.arenaCompare.note")}</span>
        </Text>
      </Inline>
    </DashboardCard>
  );
}

export default ArenaRankComparison;
