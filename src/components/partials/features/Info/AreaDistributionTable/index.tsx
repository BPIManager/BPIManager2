import { useState } from "react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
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
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <DashboardCard>
      <Inline gap="md" align="center" justify="between" marginBottom="lg">
        <Text as="h3" variant="section-eyebrow">
          {t("siteInfo.areaDist.title")}
        </Text>
        <Select
          value={version}
          onValueChange={(v) => {
            setVersion(v);
            setVisibleCount(PAGE_SIZE);
          }}
        >
          <SelectTrigger className="h-7 w-28 border-bpim-border bg-bpim-surface-2/60 text-xs hover:bg-bpim-overlay focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-bpim-border bg-bpim-bg">
            {availableVersions.map((v) => (
              <SelectItem key={v.value} value={v.value} className="text-xs">
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Inline>

      <Stack gap="sm">
        {visible.map((entry, i) => (
          <Inline key={entry.area} gap="lg" align="center">
            <Text
              width="5"
              variant="caption"
              align="right"
              family="mono"
              noShrink
            >
              {i + 1}
            </Text>
            <Text
              width="24"
              variant="inherit"
              size="xs"
              color="text"
              noShrink
              truncate
            >
              {entry.area}
            </Text>
            <Inline gap="md" align="center" grow>
              <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-bpim-surface-2">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-bpim-primary"
                  style={{ width: `${(entry.count / max) * 100}%` }}
                />
              </div>
              <Text
                width="10"
                variant="strong-small"
                align="right"
                family="mono"
                noShrink
              >
                {entry.count.toLocaleString()}
              </Text>
            </Inline>
          </Inline>
        ))}
      </Stack>

      {hasMore && (
        <Button
          variant="ghost"
          size="sm"
          foreground="muted"
          hoverForeground="text"
          marginTop="lg"
          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          fullWidth
        >
          {tFormat("siteInfo.areaDist.showMore", {
            count: entries.length - visibleCount,
          })}
        </Button>
      )}
    </DashboardCard>
  );
}

export default AreaDistributionTable;
