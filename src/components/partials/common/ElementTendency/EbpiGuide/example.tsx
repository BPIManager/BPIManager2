import type { ReactNode } from "react";
import Grid from "@/components/ui/complex/layout/box/grid";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";

/** 説明用の譜面。share は難しさのうち皿が占める割合、weight は eBPI での重み（0 は対象外） */
const CHARTS = [
  { name: "A", share: 80, bpi: 20, weight: 2, className: "bg-bpim-primary/60" },
  { name: "B", share: 40, bpi: 50, weight: 1, className: "bg-bpim-primary/30" },
  { name: "C", share: 10, bpi: 80, weight: 0, className: "bg-bpim-muted/30" },
];

type Chart = (typeof CHARTS)[number];

const ROW = "4rem minmax(0,1fr) 3rem 3.5rem";

/** 譜面ごとの、皿が占める割合と、それで決まる重み */
export function ShareChart() {
  const { t, tFormat } = useTranslation();
  return (
    <Surface
      display="flex"
      variant="tint"
      padding="md"
      direction="col"
      gap={2}
      textStyle="body"
    >
      <Grid template={ROW} align="center" gap={2} tone="muted">
        <span>{t("tendency.guide.ex.chart")}</span>
        <span>{t("tendency.guide.ex.scratchShare")}</span>
        <Text textAlign="right">BPI</Text>
        <Text textAlign="right">{t("tendency.guide.ex.weight")}</Text>
      </Grid>
      {CHARTS.map(({ name, share, bpi, weight }) => (
        <Grid key={name} template={ROW} align="center" gap={2}>
          <Text textStyle="strong" tone="default">
            {tFormat("tendency.guide.ex.chartName", { name })}
          </Text>
          <Flex as="span" align="center" gap={2}>
            <Swatch
              as="span"
              paint="track"
              shape="bar"
              h={3}
              flex={1}
              overflow="hidden"
            >
              <Swatch
                as="span"
                paint="primary"
                shape="square"
                display="block"
                h="full"
                style={{ width: `${share}%` }}
              />
            </Swatch>
            <Text w={8} textAlign="right" numeric tone="default">
              {share}%
            </Text>
          </Flex>
          <Text textAlign="right" numeric tone="default">
            {bpi}
          </Text>
          <Text
            textAlign="right"
            numeric={weight > 0}
            textStyle={weight > 0 ? "strong" : undefined}
            tone={weight > 0 ? "primary" : "muted"}
          >
            {weight > 0 ? `×${weight}` : t("tendency.guide.ex.excluded")}
          </Text>
        </Grid>
      ))}
    </Surface>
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
  const { tFormat } = useTranslation();
  const used = CHARTS.filter((c) => weightOf(c) > 0);
  const sum = used.reduce((acc, c) => acc + weightOf(c), 0);
  const average = used.reduce((acc, c) => acc + weightOf(c) * c.bpi, 0) / sum;
  return (
    <Flex direction="col" gap={1.5}>
      <Flex align="end" justify="between" gap={2}>
        <Flex as="span" direction="col">
          <Text textStyle="heading" tone="default">
            {label}
          </Text>
          <Text textStyle="body" tone="muted">
            {note}
          </Text>
        </Flex>
        <Text textStyle="display" numeric tone="default">
          {average.toFixed(0)}
        </Text>
      </Flex>
      <Swatch
        paint="data"
        shape="bar"
        display="flex"
        gap={0.5}
        overflow="hidden"
      >
        {used.map((c) => (
          <Flex
            as="span"
            key={c.name}
            minW={0}
            direction="col"
            align="center"
            padY="sm"
            textStyle="body"
            tone="default"
            className={c.className}
            style={{ flexGrow: weightOf(c), flexBasis: 0 }}
          >
            <Text textStyle="strong">
              {tFormat("tendency.guide.ex.chartName", { name: c.name })}
            </Text>
            <Text numeric>{Math.round((weightOf(c) / sum) * 100)}%</Text>
          </Flex>
        ))}
      </Swatch>
    </Flex>
  );
}

/** 同じスコアでも、曲の数え方で総合 BPI と eBPI が変わることを見せる */
export function AverageComparison() {
  const { t } = useTranslation();
  return (
    <Surface display="flex" variant="tint" padding="md" direction="col" gap={4}>
      <AverageBar
        label={t("tendency.guide.ex.totalBpi")}
        note={t("tendency.guide.ex.totalNote")}
        weightOf={() => 1}
      />
      <AverageBar
        label={t("tendency.guide.ex.scratchEbpi")}
        note={t("tendency.guide.ex.scratchNote")}
        weightOf={(c) => c.weight}
      />
    </Surface>
  );
}
