import { useId } from "react";
import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { ChevronRight } from "lucide-react";
import ElementPreview from "@/components/partials/common/Charts/ElementPreview";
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
import { sortTendencies, tendencyHref } from "@/utils/stats/elementTendency";
import { cn } from "@/lib/utils";
import { GapBar, RankText, VerdictBadge } from "../parts";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

export function VersionSelect({
  version,
  onChange,
}: {
  version: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <Flex w={{ base: "full", sm: 60 }} minW={0} direction="col" gap={1.5}>
      <Text
        as="label"
        htmlFor={id}
        fontSize="2xs"
        fontWeight="bold"
        color="bpim-muted"
      >
        Version
      </Text>
      <Select value={version} onValueChange={onChange}>
        <Box
          asChild
          h={9}
          w="full"
          borderColor="bpim-border"
          bg="bpim-bg"
          color="bpim-text"
        >
          <SelectTrigger id={id}>
            <SelectValue />
          </SelectTrigger>
        </Box>
        <Box asChild borderColor="bpim-border" bg="bpim-bg" color="bpim-text">
          <SelectContent>
            {versionsNonDisabledCollection.map((v) => (
              <SelectItem key={v.value} value={v.value}>
                {v.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Box>
      </Select>
    </Flex>
  );
}

/** 棒の端にあたる BPI の差の下限。差が小さい人の棒が大げさに伸びないようにする */
const MIN_GAP_SCALE = 5;

const ROW_GRID =
  "grid grid-cols-[auto_minmax(0,1fr)_auto_1rem] items-center gap-x-4 px-4 @2xl:grid-cols-[auto_minmax(0,1fr)_minmax(10rem,18rem)_9rem_1rem]";

function ElementRow({
  tendency,
  max,
  href,
}: {
  tendency: ElementTendency;
  max: number;
  href: string;
}) {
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
      <Box
        asChild
        fx="element-preview-host"
        gapY={1}
        py={3}
        transition="colors"
        _hover={{ bg: "bpim-overlay/60" }}
        _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
      >
        <Link href={href} className={ROW_GRID}>
          <Box asChild rowSpan={{ base: 2, "@2xl": 1 }}>
            <ElementPreview element={element} />
          </Box>
          <Flex minW={0} direction="col" gap={0.5}>
            <Flex align="center" gap={2}>
              <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                {ELEMENT_LABELS[element]}
              </Text>
              <VerdictBadge verdict={verdict} />
            </Flex>
            <Text fontSize="xs" color="bpim-muted">
              {playedCount}/{songCount}曲
            </Text>
          </Flex>
          <Box
            order={{ base: "last", "@2xl": "none" }}
            colSpan={{ base: 3, "@2xl": 1 }}
          >
            <GapBar gap={bpiGap} verdict={verdict} max={max} />
          </Box>
          <Flex direction="col" align="end">
            <Text
              as="p"
              fontFamily="mono"
              fontSize="sm"
              fontWeight="bold"
              color="bpim-text"
            >
              {playedCount > 0 ? totalBpi.toFixed(2) : "-"}
            </Text>
            <Text as="p" fontSize="sm">
              <RankText rank={rank} total={total} />
            </Text>
          </Flex>
          <Box
            as={ChevronRight}
            h={4}
            w={4}
            color="bpim-muted"
            aria-hidden="true"
          />
        </Link>
      </Box>
    </li>
  );
}

function ListHeader({ className }: { className?: string }) {
  return (
    <Box
      borderB
      borderColor="bpim-border"
      py={2}
      fontSize="xs"
      color="bpim-muted"
      className={cn(ROW_GRID, className)}
    >
      <Text colSpan={2}>傾向</Text>
      <Text display={{ base: "hidden", "@2xl": "block" }}>
        ☆12全体の平均BPIとの差
      </Text>
      <Text textAlign="right">eBPI</Text>
      <span />
    </Box>
  );
}

/** 広い画面では、並び順の前半を左、後半を右の 2 列に分ける。狭い画面では 1 列につなげる */
function TendencyOverviewView({
  data,
  userId,
}: {
  data: ElementTendencyResponse;
  userId: string;
}) {
  const rows = sortTendencies(data.elements);
  const max = Math.max(
    MIN_GAP_SCALE,
    ...rows.map((e) => Math.abs(e.bpiGap ?? 0)),
  );
  const half = Math.ceil(rows.length / 2);
  return (
    <Grid
      asChild
      overflow="hidden"
      p={0}
      cols={{ "@3xl/tendency": 2 }}
      divideX={{ "@3xl/tendency": true }}
      divideColor={{ "@3xl/tendency": "bpim-border" }}
    >
      <DashCard>
        {[rows.slice(0, half), rows.slice(half)].map((column, i) => (
          <Box key={i} container minW={0}>
            <Box
              asChild
              display={{
                base: i === 1 ? "hidden" : undefined,
                "@3xl/tendency": i === 1 ? "grid" : undefined,
              }}
            >
              <ListHeader />
            </Box>
            <Flex
              as="ul"
              direction="col"
              divideY
              divideColor="bpim-border"
              borderT={{
                base: i === 1 ? true : undefined,
                "@3xl/tendency": i === 1 ? 0 : undefined,
              }}
              borderColor={i === 1 ? "bpim-border" : undefined}
            >
              {column.map((e) => (
                <ElementRow
                  key={e.element}
                  tendency={e}
                  max={max}
                  href={tendencyHref(userId, data.version, e.element)}
                />
              ))}
            </Flex>
          </Box>
        ))}
      </DashCard>
    </Grid>
  );
}

export default TendencyOverviewView;
