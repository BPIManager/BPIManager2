import { cn } from "@/lib/utils";
import {
  getBpiBarColor,
  type ArenaSongPoint,
} from "@/hooks/metrics/useArenaAnalysis";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const BpiRankingList = ({
  title,
  songs,
  maxAbsBpi,
  reverse = false,
}: {
  title: string;
  songs: ArenaSongPoint[];
  maxAbsBpi: number;
  reverse?: boolean;
}) => (
  <div className="rounded-xl border border-bpim-border bg-bpim-bg p-5 shadow-sm">
    <Text
      variant="inherit"
      as="h3"
      size="10px"
      weight="black"
      color="muted"
      tracking="widest"
      transform="uppercase"
      marginBottom="xl"
    >
      {title}
    </Text>
    <Stack gap="sm">
      {songs.map((song, i) => {
        const pct = Math.min(100, (Math.abs(song.bpi) / maxAbsBpi) * 100);
        return (
          <Inline key={i} gap="md" align="center">
            {!reverse && (
              <Text
                width="4"
                variant="inherit"
                size="10px"
                weight="bold"
                color="muted"
                align="right"
                noShrink
              >
                {i + 1}
              </Text>
            )}
            <Stack gap="micro" minWidth="0" grow>
              <Inline gap="md" align="center" justify="between">
                <Text
                  variant="inherit"
                  size="11px"
                  weight="bold"
                  color="text"
                  truncate
                >
                  {song.title}
                </Text>
                <Text
                  style={{
                    color: reverse ? "#64748b" : getBpiBarColor(song.bpi),
                  }}
                  variant="inherit"
                  size="11px"
                  weight="black"
                  family="mono"
                  noShrink
                >
                  {song.bpi.toFixed(1)}
                </Text>
              </Inline>
              <Inline
                height="1.5"
                overflow="hidden"
                gap="none"
                align="stretch"
                fullWidth
                radius="full"
                surface="raised"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    reverse && "ml-auto bg-slate-500",
                  )}
                  style={{
                    width: `${pct}%`,
                    ...(reverse
                      ? {}
                      : { backgroundColor: getBpiBarColor(song.bpi) }),
                  }}
                />
              </Inline>
            </Stack>
          </Inline>
        );
      })}
    </Stack>
  </div>
);

export default BpiRankingList;
