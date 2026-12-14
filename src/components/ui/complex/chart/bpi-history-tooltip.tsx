import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { BpiHistoryUpdatedSong } from "@/types/stats/bpiHistory";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export interface ChartDataPoint {
  date: string;
  myBpi?: number;
  rivalBpi?: number;
  updateCount: number;
  updatedSongs?: BpiHistoryUpdatedSong[];
  count?: number;
  activityCount?: number;
}

interface HistoryTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: ChartDataPoint }>;
  label?: string | number;
  myName?: string;
  rivalName?: string;
  activityLabel?: string;
}

export const HistoryTooltip = ({
  active,
  payload,
  label,
  myName,
  rivalName,
  activityLabel,
}: HistoryTooltipProps) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  const isComparison = data.rivalBpi !== undefined;

  return (
    <div className="min-w-50 max-w-75 rounded-md border border-bpim-border bg-bpim-surface p-3 shadow-xl">
      <Stack gap="xs">
        <Text variant="muted-strong-small" as="p">
          {label}
        </Text>

        {isComparison ? (
          <>
            <Inline gap="none" align="center" justify="between">
              <Text variant="inherit" size="xs" weight="bold" color="primary">
                {myName}
              </Text>
              <Text
                variant="inherit"
                size="sm"
                weight="bold"
                color="primary"
                family="mono"
              >
                {data.myBpi?.toFixed(2)}
              </Text>
            </Inline>
            <Inline gap="none" align="center" justify="between">
              <Text variant="inherit" size="xs" weight="bold" color="warning">
                {rivalName}
              </Text>
              <Text
                variant="inherit"
                size="sm"
                weight="bold"
                color="warning"
                family="mono"
              >
                {data.rivalBpi?.toFixed(2)}
              </Text>
            </Inline>
            <div className="my-1 h-px w-full bg-bpim-overlay/60" />
            <Inline gap="none" align="center" justify="between">
              <Text variant="caption">{t("dashboard.bpiHistory.diff")}</Text>
              <Text
                variant="inherit"
                as="span"
                className={cn(
                  "font-mono text-xs font-bold",
                  (data.myBpi ?? 0) - (data.rivalBpi ?? 0) > 0
                    ? "text-bpim-success"
                    : "text-bpim-danger",
                )}
              >
                {(data.myBpi ?? 0) - (data.rivalBpi ?? 0) > 0 ? "+" : ""}
                {((data.myBpi ?? 0) - (data.rivalBpi ?? 0)).toFixed(2)}
              </Text>
            </Inline>
          </>
        ) : (
          <>
            <Inline gap="xl" align="center" justify="between">
              <Text
                variant="inherit"
                as="p"
                size="sm"
                weight="bold"
                color="primary"
              >
                {t("dashboard.bpiHistory.totalBpi")}: {data.myBpi?.toFixed(2)}
              </Text>
              {data.count !== undefined && (
                <Text variant="caption">
                  {t("dashboard.bpiHistory.cumulative")}: {data.count}
                  {t("dashboard.songUnit")}
                </Text>
              )}
            </Inline>
            {data.activityCount !== undefined && activityLabel && (
              <Text variant="caption">
                {activityLabel}: {data.activityCount}
              </Text>
            )}
            {data.updateCount > 0 && (
              <>
                <div className="my-2 h-px w-full bg-bpim-overlay/60" />
                <Text
                  variant="strong-small"
                  as="p"
                  color="success"
                >
                  UPDATED: {data.updateCount} items
                </Text>
                <Stack
                  maxHeight="30"
                  paddingRight="xs"
                  gap="xs"
                  fullWidth
                  scrollable
                >
                  {data.updatedSongs?.map((song, idx) => {
                    const bpiDiff = song.newBpi - (song.prevBpi ?? song.newBpi);
                    return (
                      <Stack key={idx} gap="none">
                        <Text
                          as="p"
                          variant="body"
                          color="text-soft"
                        >
                          • {song.title}
                        </Text>
                        <Inline asChild align="center" gap="xs">
                          <Text
                            className="pl-2.5"
                            as="div"
                            variant="caption"
                            family="mono"
                          >
                            <span>
                              {song.prevExScore ?? "-"} → {song.newExScore}
                            </span>
                            <Text
                              as="span"
                              variant="inherit"
                              color="text-faint"
                            >
                              /
                            </Text>
                            <span>
                              {song.prevBpi?.toFixed(2) ?? "-"} →{" "}
                              {song.newBpi.toFixed(2)}
                            </span>
                            {song.prevBpi !== null && (
                              <Text
                                variant="inherit"
                                as="span"
                                className={cn(
                                  "font-bold",
                                  bpiDiff > 0
                                    ? "text-bpim-success"
                                    : bpiDiff < 0
                                      ? "text-bpim-danger"
                                      : "text-bpim-muted",
                                )}
                              >
                                ({bpiDiff > 0 ? "+" : ""}
                                {bpiDiff.toFixed(2)})
                              </Text>
                            )}
                          </Text>
                        </Inline>
                      </Stack>
                    );
                  })}
                </Stack>
              </>
            )}
          </>
        )}
      </Stack>
    </div>
  );
};
