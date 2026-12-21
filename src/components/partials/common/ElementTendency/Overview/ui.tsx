import { useId } from "react";
import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { ChevronRight } from "lucide-react";
import ElementPreview from "@/components/ui/complex/iidx/element-preview/element-preview";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import type {
  ElementTendency,
  ElementTendencyResponse,
} from "@/types/stats/elementTendency";
import {
  sortTendencies,
  type TendencyHrefOf,
} from "@/utils/stats/elementTendency";
import { GapBar, RankText } from "../parts";
import VerdictBadge from "@/components/ui/complex/iidx/verdict-badge/verdict-badge";
import { CompareHeader, CompareRow } from "./compare";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

export function VersionSelect({
  version,
  onChange,
}: {
  version: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  const { t } = useTranslation();
  return (
    <Box asChild w={{ base: "full", sm: 60 }}>
      <FilterField label={t("filter.label.version")} htmlFor={id}>
        <Select value={version} onValueChange={onChange}>
          <Box asChild h={9} w="full" tone="default">
            <SelectTrigger id={id}>
              <SelectValue />
            </SelectTrigger>
          </Box>
          <Box asChild tone="default">
            <SelectContent>
              {versionsNonDisabledCollection.map((v) => (
                <SelectItem key={v.value} value={v.value}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Box>
        </Select>
      </FilterField>
    </Box>
  );
}

/** 棒の端にあたる BPI の差の下限。差が小さい人の棒が大げさに伸びないようにする */
const MIN_GAP_SCALE = 5;

const ROW_TEMPLATE = {
  base: "auto minmax(0,1fr) auto 1rem",
  "@2xl": "auto minmax(0,1fr) minmax(10rem,18rem) 9rem 1rem",
};

function ElementRow({
  tendency,
  max,
  href,
}: {
  tendency: ElementTendency;
  max: number;
  href: string;
}) {
  const { tFormat } = useTranslation();
  const {
    element,
    bpiGap,
    verdict,
    totalBpi,
    rank,
    total,
    songCount,
    playedCount,
  } = tendency;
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
          <Flex minW={0} direction="col" gap={0.5}>
            <Flex align="center" gap={2}>
              <Text textStyle="heading" tone="default">
                {ELEMENT_LABELS[element]}
              </Text>
              <VerdictBadge verdict={verdict} />
            </Flex>
            <Text textStyle="body" tone="muted">
              {tFormat("tendency.detail.songsPlayed", {
                played: playedCount,
                total: songCount,
              })}
            </Text>
          </Flex>
          <Box
            order={{ base: "last", "@2xl": "none" }}
            colSpan={{ base: 3, "@2xl": 1 }}
          >
            <GapBar gap={bpiGap} verdict={verdict} max={max} />
          </Box>
          <Flex direction="col" align="end">
            <Text as="p" textStyle="heading" numeric tone="default">
              {playedCount > 0 ? totalBpi.toFixed(2) : "-"}
            </Text>
            <Text as="p" textStyle="lead">
              <RankText rank={rank} total={total} />
            </Text>
          </Flex>
          <Box as={ChevronRight} h={4} w={4} tone="muted" aria-hidden="true" />
        </Link>
      </Surface>
    </li>
  );
}

function ListHeader({ className }: { className?: string }) {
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
      <span />
    </Surface>
  );
}

/** 比べる相手。渡すと各傾向に相手の BPI 差と eBPI を並べ、相手の得意な順に並べる */
export interface TendencyRival {
  data: ElementTendencyResponse;
  name: string;
}

interface OverviewRow {
  tendency: ElementTendency;
  rival?: ElementTendency;
}

/** 相手がいれば相手の得意な順、いなければ自分の得意な順 */
function toRows(
  data: ElementTendencyResponse,
  rival?: TendencyRival,
): OverviewRow[] {
  if (!rival)
    return sortTendencies(data.elements).map((tendency) => ({ tendency }));
  const mine = new Map(data.elements.map((e) => [e.element, e]));
  return sortTendencies(rival.data.elements).flatMap((r) => {
    const tendency = mine.get(r.element);
    return tendency ? [{ tendency, rival: r }] : [];
  });
}

/** 広い画面では、並び順の前半を左、後半を右の 2 列に分ける。狭い画面では 1 列につなげる */
function TendencyOverviewView({
  data,
  hrefOf,
  rival,
}: {
  data: ElementTendencyResponse;
  hrefOf: TendencyHrefOf;
  rival?: TendencyRival;
}) {
  const rows = toRows(data, rival);
  const max = Math.max(
    MIN_GAP_SCALE,
    ...rows.flatMap((r) =>
      [r.tendency, r.rival].map((e) => Math.abs(e?.bpiGap ?? 0)),
    ),
  );
  const half = Math.ceil(rows.length / 2);
  const Header = rival ? CompareHeader : ListHeader;
  return (
    <Grid
      asChild
      overflow="hidden"
      cols={{ "@3xl/tendency": 2 }}
      rule="betweenFlip"
    >
      <DashCard padding="none">
        {[rows.slice(0, half), rows.slice(half)].map((column, i) => (
          <Box key={i} container minW={0}>
            <Box
              asChild
              display={{
                base: i === 1 ? "hidden" : undefined,
                "@3xl/tendency": i === 1 ? "grid" : undefined,
              }}
            >
              <Header />
            </Box>
            <Flex as="ul" direction="col" rule="betweenY">
              {column.map(({ tendency, rival: r }) => {
                const href = hrefOf(data.version, tendency.element);
                return r && rival ? (
                  <CompareRow
                    key={tendency.element}
                    tendency={tendency}
                    rival={r}
                    rivalName={rival.name}
                    max={max}
                    href={href}
                  />
                ) : (
                  <ElementRow
                    key={tendency.element}
                    tendency={tendency}
                    max={max}
                    href={href}
                  />
                );
              })}
            </Flex>
          </Box>
        ))}
      </DashCard>
    </Grid>
  );
}

export default TendencyOverviewView;
