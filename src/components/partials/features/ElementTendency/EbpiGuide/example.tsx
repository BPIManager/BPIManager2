import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

/** 説明用の譜面。share は難しさのうち皿が占める割合、weight は eBPI での重み（0 は対象外） */
const CHARTS = [
  { name: "A", share: 80, bpi: 20, weight: 2, className: "bg-bpim-primary/60" },
  { name: "B", share: 40, bpi: 50, weight: 1, className: "bg-bpim-primary/30" },
  { name: "C", share: 10, bpi: 80, weight: 0, className: "bg-bpim-muted/30" },
];

type Chart = (typeof CHARTS)[number];

const ROW =
  "grid grid-cols-[4rem_minmax(0,1fr)_3rem_3.5rem] items-center gap-2";

/** 譜面ごとの、皿が占める割合と、それで決まる重み */
export function ShareChart() {
  return (
    <Stack textSize="xs" gap="md" radius="lg" surface="raised" padding="lg">
      <div className={cn(ROW, "text-bpim-muted")}>
        <span>譜面</span>
        <span>皿の割合</span>
        <Text variant="inherit" align="right">
          BPI
        </Text>
        <Text variant="inherit" align="right">
          重み
        </Text>
      </div>
      {CHARTS.map(({ name, share, bpi, weight }) => (
        <div key={name} className={ROW}>
          <Text variant="inherit" weight="bold" color="text">
            譜面{name}
          </Text>
          <Inline asChild gap="md" align="center">
            <span>
              <Text
                variant="inherit"
                as="span"
                className="h-3 flex-1 overflow-hidden rounded-sm bg-bpim-overlay"
              >
                <Text
                  variant="inherit"
                  as="span"
                  display="block"
                  className="h-full bg-bpim-primary"
                  style={{ width: `${share}%` }}
                />
              </Text>
              <Text
                width="8"
                variant="inherit"
                color="text"
                align="right"
                family="mono"
              >
                {share}%
              </Text>
            </span>
          </Inline>
          <Text variant="inherit" color="text" align="right" family="mono">
            {bpi}
          </Text>
          <Text
            as="span"
            variant="inherit"
            align="right"
            family={weight > 0 ? "mono" : undefined}
            weight={weight > 0 ? "bold" : undefined}
            color={weight > 0 ? "primary" : "muted"}
          >
            {weight > 0 ? `×${weight}` : "対象外"}
          </Text>
        </div>
      ))}
    </Stack>
  );
}

function AverageBar({
  label,
  note,
  weightOf,
}: {
  label: string;
  note: ReactNode;
  weightOf: (chart: Chart) => number;
}) {
  const used = CHARTS.filter((c) => weightOf(c) > 0);
  const sum = used.reduce((acc, c) => acc + weightOf(c), 0);
  const average = used.reduce((acc, c) => acc + weightOf(c) * c.bpi, 0) / sum;
  return (
    <Stack gap="sm">
      <Inline gap="md" align="end" justify="between">
        <Stack asChild gap="none">
          <span>
            <Text variant="strong">{label}</Text>
            <Text variant="supporting">{note}</Text>
          </span>
        </Stack>
        <Text
          variant="inherit"
          size="xl"
          weight="bold"
          color="text"
          family="mono"
        >
          {average.toFixed(0)}
        </Text>
      </Inline>
      <Inline overflow="hidden" gap="micro" align="stretch" radius="md">
        {used.map((c) => (
          <Text
            variant="inherit"
            as="span"
            key={c.name}
            className={cn(
              "flex min-w-0 flex-col items-center py-1.5 text-xs text-bpim-text",
              c.className,
            )}
            style={{ flexGrow: weightOf(c), flexBasis: 0 }}
          >
            <Text variant="inherit" weight="bold">
              譜面{c.name}
            </Text>
            <Text variant="inherit" family="mono">
              {Math.round((weightOf(c) / sum) * 100)}%
            </Text>
          </Text>
        ))}
      </Inline>
    </Stack>
  );
}

/** 同じスコアでも、曲の数え方で総合 BPI と eBPI が変わることを見せる */
export function AverageComparison() {
  return (
    <Stack gap="xl" radius="lg" surface="raised" padding="lg">
      <AverageBar
        label="総合BPI"
        note="どの譜面も同じ重み"
        weightOf={() => 1}
      />
      <AverageBar
        label="皿のeBPI"
        note="皿の割合が大きい譜面ほど重い"
        weightOf={(c) => c.weight}
      />
    </Stack>
  );
}
