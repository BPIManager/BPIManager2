import { useState } from "react";
import CurrentDistribution from "./legacy/distribution-chart";
import CurrentHistory from "./legacy/bpi-distribution-history";
import HistoryHelp from "@/components/partials/common/DashBoard/BpiBoxStats/HelpContent";
import CurrentRadar from "./legacy/bpi-radar";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { DashCard } from "@/components/ui/dashcard";
import HelpTooltip from "@/components/ui/help-tooltip";
import DistributionChart from "@/components/ui/complex/chart/distribution-chart";
import BpiDistributionHistory from "@/components/ui/complex/chart/bpi-distribution-history";
import BpiRadar from "@/components/ui/complex/chart/bpi-radar";
import { getBpiColorFromTheme } from "@/constants/theme/bpiColor";
import { getRankColorFromTheme } from "@/constants/theme/djRankColor";
import { getScoreRateColorFromTheme } from "@/constants/theme/scoreRateColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { distributionLabels, historyLabels } from "./dashboard-chart-labels";
import { useChartColors } from "@/hooks/common/useChartColors";
import type { RankDisplayMode } from "@/types/ui/distribution";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import type { ReviewCase } from "./ReviewComparison";
import { bpiHistory, radar, rivalRadar } from "./dashboard-chart-fixtures";
import Text from "@/components/ui/complex/typography/text";

const ranks = ["F", "E", "D", "C", "B", "A", "AA", "AAA", "MAX-"];
const steps = [10, 5, 2, 1];

function DistributionExample({
  current,
  kind,
}: {
  current?: boolean;
  kind: "rank" | "bpi" | "version";
}) {
  const [mode, setMode] = useState<RankDisplayMode>("rank");
  const [stepIndex, setStepIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const colors = useChartColors();
  const { locale } = useTranslation();
  const step = steps[stepIndex];
  const isRate = kind === "rank" && mode === "scoreRate";
  const stepEnabled = kind === "bpi" || isRate;
  const labels =
    kind === "version"
      ? ["28", "29", "30", "31", "32", "33"]
      : !stepEnabled
        ? ranks
        : [
            ...(!isRate ? ["<-10"] : []),
            ...Array.from({ length: (isRate ? 100 : 110) / step }, (_, index) =>
              String(index * step - (isRate ? 0 : 10)),
            ),
            isRate ? "100" : "100+",
          ];
  const makeData = (offset: number) =>
    labels.map((label, i) => ({
      label,
      count: Math.round(
        150 * Math.exp(-((i / labels.length - offset) ** 2) * 23) + (i % 3),
      ),
    }));
  const props = {
    title:
      kind === "version"
        ? "バージョン別譜面数"
        : kind === "bpi"
          ? "BPI 分布"
          : isRate
            ? "スコアレート分布"
            : "DJ RANK 分布",
    myData: makeData(0.62),
    getColor: (label: string) =>
      kind === "version"
        ? colors.primary
        : kind === "bpi"
          ? getBpiColorFromTheme(label, colors)
          : isRate
            ? getScoreRateColorFromTheme(label, colors)
            : getRankColorFromTheme(label, colors),
    myName: "自分",
    rivalComparison: { rivalData: makeData(0.68), rivalName: "DJ RIVAL" },
    displayMode: kind === "rank" ? { mode, onModeChange: setMode } : undefined,
    stepControl: stepEnabled
      ? {
          step,
          onStepFiner: () => setStepIndex(stepIndex + 1),
          onStepCoarser: () => setStepIndex(stepIndex - 1),
          canStepFiner: stepIndex < steps.length - 1,
          canStepCoarser: stepIndex > 0,
        }
      : undefined,
    formatAxisLabel: kind === "version" ? (label: string) => label : undefined,
    getAction: (label: string) => ({
      label: "スコア一覧を表示",
      onClick: () => setSelected(label),
    }),
  };

  return (
    <>
      {current ? (
        <CurrentDistribution {...props} isLoading={false} />
      ) : (
        <DashboardCard>
          <DistributionChart {...props} labels={distributionLabels(locale)} />
        </DashboardCard>
      )}
      {selected && (
        <output className="text-xs text-bpim-muted">
          選択した区分 {selected}
        </output>
      )}
    </>
  );
}

export function HistoryExample({ current = false }: { current?: boolean }) {
  const [period, setPeriod] = useState<StatsGroupBy>("month");
  const { locale } = useTranslation();
  const props = {
    data: bpiHistory[period],
    groupBy: period,
    onGroupByChange: setPeriod,
  };
  return current ? (
    <CurrentHistory {...props} isLoading={false} />
  ) : (
    <DashboardCard>
      <BpiDistributionHistory
        {...props}
        labels={historyLabels(locale)}
        help={
          <HelpTooltip>
            <HistoryHelp />
          </HelpTooltip>
        }
      />
    </DashboardCard>
  );
}

function RadarExample({ current = false }: { current?: boolean }) {
  const props = {
    data: radar,
    rivalData: rivalRadar,
    labels: { me: "自分", rival: "DJ RIVAL" },
  };
  const Card = current ? DashCard : DashboardCard;
  const Chart = current ? CurrentRadar : BpiRadar;
  const [category, setCategory] = useState("");
  return (
    <Card>
      <div className="flex flex-wrap justify-between gap-2 text-xs">
        <Text
          variant="inherit"
          as="h3"
          className="text-sm font-bold text-bpim-muted"
        >
          BPIレーダー
        </Text>
        <div className="flex gap-3">
          <Text variant="inherit" as="span" className="text-bpim-primary">
            ● 自分
          </Text>
          <Text variant="inherit" as="span" className="text-bpim-warning">
            ● DJ RIVAL
          </Text>
        </div>
      </div>
      <div className="grid min-w-0 items-center gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)]">
        <Chart {...props} />
        <div className="grid gap-1">
          {(Object.keys(radar) as (keyof typeof radar)[])
            .sort((a, b) => radar[b] - radar[a])
            .map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key.toUpperCase())}
                className="flex justify-between gap-2 rounded-md border border-bpim-border bg-bpim-surface-2 px-2 py-1.5 text-xs hover:bg-bpim-overlay"
                aria-label={key.toUpperCase() + " のスコア一覧を表示"}
              >
                <span>{key.toUpperCase()}</span>
                <Text variant="inherit" as="span" className="font-mono">
                  {radar[key].toFixed(2)} / {rivalRadar[key].toFixed(2)}
                </Text>
              </button>
            ))}
        </div>
      </div>
      {category && (
        <output className="text-xs text-bpim-muted">
          選択したカテゴリ {category}
        </output>
      )}
    </Card>
  );
}

export const dashboardChartCases: ReviewCase[] = [
  ...(
    [
      ["DJ RANK・スコアレート分布", "rank", "DJRankDistribution/ui.tsx"],
      ["BPI 分布", "bpi", "BPIDistribution/ui.tsx"],
      ["バージョン別譜面数", "version", "VersionCountDistribution/index.tsx"],
    ] as const
  ).map(([label, kind, source]) => ({
    label,
    sources: [
      "common/DashBoard/" + source,
      "common/DashBoard/DistributionChart/ui.tsx",
    ],
    current: <DistributionExample current kind={kind} />,
    proposal: <DistributionExample kind={kind} />,
  })),
  {
    label: "総合 BPI 分布推移",
    sources: ["common/DashBoard/BpiBoxStats/ui.tsx"],
    current: <HistoryExample current />,
    proposal: <HistoryExample />,
  },
  {
    label: "BPI レーダー",
    sources: [
      "common/DashBoard/Radar/RadarSection.tsx",
      "common/DashBoard/Radar/index.tsx",
    ],
    current: <RadarExample current />,
    proposal: <RadarExample />,
  },
];
