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

function ArenaRankComparison({
  selfReported,
}: {
  selfReported: Record<string, ArenaRankEntry[]> | undefined;
}) {
  const selfReportedByVersion = selfReported ?? {};
  const { t } = useTranslation();
  const availableVersions = versionsNonDisabledCollection.filter(
    (v) => selfReportedByVersion[v.value]?.some((e) => e.count > 0),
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
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase text-bpim-muted">
          {t("siteInfo.arenaRank.title")}
        </h3>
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
      </div>

      {isError ? (
        <p className="text-xs text-bpim-muted">
          {t("siteInfo.arenaCompare.notGenerated")}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-[48px_1fr_52px_52px_52px] gap-x-3 px-1">
            <span className="text-[8px] font-bold uppercase text-bpim-muted">
              {t("siteInfo.arenaCompare.rank")}
            </span>
            <span className="text-[9px] font-bold uppercase text-bpim-muted" />
            <span className="text-right text-[8px] font-bold uppercase text-bpim-muted">
              BPIM2
            </span>
            <span className="text-right text-[8px] font-bold uppercase text-bpim-muted">
              {t("siteInfo.arenaCompare.allPlayers")}
            </span>
            <span className="text-right text-[8px] font-bold uppercase text-bpim-muted">
              {t("siteInfo.arenaCompare.coverage")}
            </span>
          </div>
          {entries.map((entry) => {
            const bpim2 = entry.count;
            const off = officialMap.get(entry.rank) ?? 0;
            const coverage = off > 0 ? (bpim2 / off) * 100 : null;
            const color = getArenaClassColor(entry.rank);
            const bpim2Pct =
              off > 0 ? (bpim2 / maxOfficial) * 100 : bpim2 > 0 ? 100 : 0;
            const offPct = (off / maxOfficial) * 100;

            return (
              <div
                key={entry.rank}
                className="grid grid-cols-[48px_1fr_52px_52px_52px] items-center gap-x-3"
              >
                <span
                  className="inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[10px] font-black"
                  style={{
                    backgroundColor: color.bg,
                    color: color.text,
                    border: `1px solid ${color.border}`,
                  }}
                >
                  {entry.rank}
                </span>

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

                <span className="text-right font-mono text-xs font-bold text-bpim-text">
                  {bpim2.toLocaleString()}
                </span>
                <span className="text-right font-mono text-xs font-bold text-bpim-text">
                  {off.toLocaleString()}
                </span>
                <span className="text-right font-mono text-xs font-bold text-bpim-muted">
                  {isLoading
                    ? "..."
                    : coverage != null
                      ? `${coverage.toFixed(1)}%`
                      : "-"}
                </span>
              </div>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-2 rounded-lg border border-bpim-border bg-bpim-surface px-3 py-2 text-xs text-bpim-muted mt-2">
        <AlertCircleIcon size={12} className="shrink-0" />
        <span>
          {t("siteInfo.arenaCompare.note")}
        </span>
      </div>
    </DashboardCard>
  );
}

export default ArenaRankComparison;
