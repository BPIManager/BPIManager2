import type { RivalBpiGrowthEntry } from "@/types/stats/monthlyReview";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

function GrowthRankList({
  title,
  entries,
  valueKey,
  formatValue,
}: {
  title: string;
  entries: RivalBpiGrowthEntry[];
  valueKey: "bpiGrowth" | "growthRate";
  formatValue: (e: RivalBpiGrowthEntry) => string;
}) {
  return (
    <Stack gap="md">
      <Text
        style={{ color: "rgba(255,255,255,0.3)" }}
        as="p"
        variant="inherit"
        size="10px"
        weight="bold"
        tracking="display-wide"
        transform="uppercase"
      >
        {title}
      </Text>
      {entries.map((e, i) => {
        const value = e[valueKey];
        const accent =
          value == null
            ? "rgba(255,255,255,0.3)"
            : value >= 0
              ? "#34d399"
              : "#f87171";
        return (
          <Inline
            key={e.userId}
            style={{
              background: e.isViewer
                ? "rgba(255,255,255,0.06)"
                : "rgba(255,255,255,0.02)",
              border: e.isViewer
                ? "1px solid rgba(255,255,255,0.12)"
                : "1px solid rgba(255,255,255,0.04)",
            }}
            gap="md"
            align="center"
            radius="lg"
            paddingX="lg"
            paddingY="md"
          >
            <Text
              width="5"
              style={{ color: i < 3 ? accent : "rgba(255,255,255,0.2)" }}
              variant="inherit"
              size="xs"
              weight="black"
              align="right"
              noShrink
              tabular
            >
              {i + 1}
            </Text>
            <Text
              grow
              style={{
                color: e.isViewer
                  ? "rgba(255,255,255,0.9)"
                  : "rgba(255,255,255,0.65)",
              }}
              variant="inherit"
              size="xs"
              weight="bold"
              truncate
            >
              {e.userName}
              {e.isViewer && (
                <Text
                  style={{ color: "rgba(255,255,255,0.3)" }}
                  variant="inherit"
                  size="9px"
                  weight="bold"
                  marginStart="sm"
                >
                  YOU
                </Text>
              )}
            </Text>
            <Text
              style={{ color: accent }}
              variant="inherit"
              size="xs"
              weight="bold"
              family="mono"
              noShrink
              tabular
            >
              {formatValue(e)}
            </Text>
          </Inline>
        );
      })}
    </Stack>
  );
}

export default GrowthRankList;
