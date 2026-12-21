import type { ReactNode } from "react";
import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { ChevronRight } from "lucide-react";
import ElementPreview from "@/components/ui/complex/iidx/element-preview/element-preview";
import type { ElementTendency } from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import { GapBar, SERIES, VerdictBadges, type Series } from "../parts";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import { useTranslation } from "@/hooks/common/useTranslation";

/** eBPI と差の列は幅を決めておき、行をまたいで数値の桁をそろえる */
const ROW_TEMPLATE = {
  base: "auto minmax(0,1fr) 4rem 4rem 1rem",
  "@2xl": "auto minmax(0,1fr) minmax(10rem,18rem) 4rem 4rem 1rem",
};

/** 比較のときの、色・アイコンと人の対応 */
export function CompareLegend({
  myName,
  rivalName,
}: {
  myName: string;
  rivalName: string;
}) {
  const names: Record<Series, string> = { me: myName, rival: rivalName };
  return (
    <Flex align="center" gap={4} wrap="wrap">
      {(Object.keys(SERIES) as Series[]).map((key) => (
        <Flex key={key} align="center" gap={1.5}>
          <Box
            as={SERIES[key].icon}
            h={3.5}
            w={3.5}
            tone={SERIES[key].paint}
            aria-hidden="true"
          />
          <Text textStyle="bodyStrong" tone={SERIES[key].paint}>
            {names[key]}
          </Text>
        </Flex>
      ))}
    </Flex>
  );
}

const formatTotalBpi = ({ playedCount, totalBpi }: ElementTendency) =>
  playedCount > 0 ? totalBpi.toFixed(2) : "-";

/** 自分と相手の 2 行。棒と eBPI の行の高さをそろえる */
function PairLines({ children }: { children: [ReactNode, ReactNode] }) {
  return (
    <Flex direction="col" gap={1}>
      {children.map((line, i) => (
        <Flex key={i} h={5} align="center" justify="end">
          {line}
        </Flex>
      ))}
    </Flex>
  );
}

export function CompareRow({
  tendency,
  rival,
  rivalName,
  max,
  href,
}: {
  tendency: ElementTendency;
  rival: ElementTendency;
  rivalName: string;
  max: number;
  href: string;
}) {
  const { element } = tendency;
  const diff =
    tendency.playedCount > 0 && rival.playedCount > 0
      ? tendency.totalBpi - rival.totalBpi
      : null;
  return (
    <li>
      <Surface
        asChild
        variant="ghost"
        interactive
        display="grid"
        template={ROW_TEMPLATE}
        align="center"
        gapX={4}
        gapY={1}
        padX="lg"
        padY="md"
      >
        <Link href={href}>
          <Box asChild rowSpan={{ base: 2, "@2xl": 1 }}>
            <ElementPreview element={element} />
          </Box>
          <Flex minW={0} direction="col" align="start" gap={1}>
            <Text textStyle="heading" tone="default">
              {ELEMENT_LABELS[element]}
            </Text>
            <VerdictBadges
              verdict={tendency.verdict}
              rival={{ verdict: rival.verdict, name: rivalName }}
            />
          </Flex>
          <Box
            order={{ base: "last", "@2xl": "none" }}
            colSpan={{ base: 4, "@2xl": 1 }}
          >
            <PairLines>
              {
                [tendency, rival].map((e, i) => (
                  <Box key={i} flex={1}>
                    <GapBar
                      gap={e.bpiGap}
                      verdict={e.verdict}
                      max={max}
                      series={i === 0 ? "me" : "rival"}
                    />
                  </Box>
                )) as [ReactNode, ReactNode]
              }
            </PairLines>
          </Box>
          <PairLines>
            <Text textStyle="heading" numeric tone={SERIES.me.paint}>
              {formatTotalBpi(tendency)}
            </Text>
            <Text textStyle="heading" numeric tone={SERIES.rival.paint}>
              {formatTotalBpi(rival)}
            </Text>
          </PairLines>
          <Text
            textAlign="right"
            textStyle="heading"
            numeric
            tone={diff === null ? "muted" : diff >= 0 ? "success" : "danger"}
          >
            {diff === null ? "-" : formatBpiGap(diff)}
          </Text>
          <Box as={ChevronRight} h={4} w={4} tone="muted" aria-hidden="true" />
        </Link>
      </Surface>
    </li>
  );
}

export function CompareHeader({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <Surface
      variant="divided"
      textStyle="body"
      tone="muted"
      display="grid"
      template={ROW_TEMPLATE}
      align="center"
      gapX={4}
      padX="lg"
      padY="sm"
      className={className}
    >
      <Text colSpan={2}>{t("tendency.goal.col.tendency")}</Text>
      <Text display={{ base: "hidden", "@2xl": "block" }}>
        {t("tendency.goal.col.gap")}
      </Text>
      <Text textAlign="right">eBPI</Text>
      <Text textAlign="right">{t("tendency.detail.diff")}</Text>
      <span />
    </Surface>
  );
}
