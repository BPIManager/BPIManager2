import type { ReactNode } from "react";
import { getDJRank } from "@/utils/songs/djRank";
import { clickableProps } from "@/utils/common/clickableProps";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import RankReach from "@/components/ui/complex/iidx/rank-reach/rank-reach";
import type { NextTarget } from "@/utils/songs/nextTarget";
import LampBar from "@/components/ui/complex/iidx/lamp-bar/lamp-bar";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import type { Dim } from "@/components/ui/complex/layout/box/rule";

/** 現在ランクからの超過分（例: AAA+12）と次ランクまでの不足分（例: MAX-34）を並べる */
export const DjRankLabels = ({
  exScore,
  maxScore,
}: {
  exScore: number;
  maxScore: number;
}) => (
  <>
    {(["current", "next"] as const).map((mode) => (
      <Text
        key={mode}
        textStyle="caption"
        numeric
        tone="default"
        whitespace="nowrap"
        display={{ "max-[340px]": mode === "next" ? "hidden" : undefined }}
      >
        {getDJRank(exScore, maxScore, { mode, output: "label" })}
        <Text ml={0.5} tone="muted">
          {getDJRank(exScore, maxScore, { mode, output: "value" })}
        </Text>
      </Text>
    ))}
  </>
);

export interface ScoreRowColumn {
  label: string;
  value: ReactNode;
  /** 一覧の主な値。大きく出す */
  lead?: boolean;
  /** 値の下に出す前回の値・差分等 */
  extra?: ReactNode;
}

interface ScoreRowProps {
  title: string;
  difficulty: string;
  difficultyLevel: string | number;
  clearState?: string | null;
  exScore: number | null;
  /** ノーツ数。0 や不明のときは DJ RANK を出さない */
  notes: number;
  /** 次の目標。未プレイの曲では null */
  target: NextTarget | null;
  /** 右に並べる値（EX・BPI・Rate 等） */
  columns: ScoreRowColumn[];
  dim?: Dim;
  onClick: () => void;
  /** 行の下に足す目標の進み具合・要素の強さ等 */
  children?: ReactNode;
}

/** 楽曲一覧の 1 曲のカード。左端にランプの線、曲名の下にDJ RANKと次の目標までの進み具合、右に値の列 */
export default function ScoreRow({
  title,
  difficulty,
  difficultyLevel,
  clearState,
  exScore,
  notes,
  target,
  columns,
  dim,
  onClick,
  children,
}: ScoreRowProps) {
  return (
    <Surface
      {...clickableProps(onClick)}
      position="relative"
      w="full"
      overflow="hidden"
      variant="plain"
      interactive
      dim={dim}
    >
      <LampBar clearState={clearState} />
      <Grid cols="[minmax(0,1fr)_auto]">
        <Flex
          align="center"
          padL={{ base: "md", md: "lg" }}
          padR={{ base: "none", md: "md" }}
          padY="sm"
          minW={0}
        >
          <Flex direction="col" gap={1} w="full">
            <Text as="h3" textStyle="heading" tone="default" truncate>
              {title}
            </Text>
            <Flex align="center" gap={{ base: 1, sm: 1.5 }}>
              <DifficultyChip difficulty={difficulty} shape="level">
                {difficultyLevel}
              </DifficultyChip>
              <Text shrink={0} w={3} textStyle="bodyStrong" tone="muted">
                {difficulty.charAt(0)}
              </Text>
              {exScore !== null && notes > 0 && target && (
                <RankReach
                  exScore={exScore}
                  maxScore={notes * 2}
                  target={target}
                />
              )}
            </Flex>
          </Flex>
        </Flex>
        <Flex align="center" pad={{ base: "sm", lg: "lg" }} shrink={0}>
          <Flex align="end" gap={{ base: 2, sm: 3 }} numeric>
            {columns.map((c) => (
              <Flex
                key={c.label}
                direction="col"
                align="end"
                minW={c.lead ? 13 : 10}
              >
                <Text textStyle="caption" tone="muted">
                  {c.label}
                </Text>
                <Text
                  display="flex"
                  align="center"
                  h={6}
                  textStyle={c.lead ? "title" : "heading"}
                  tone={c.lead ? "default" : "muted"}
                >
                  {c.value}
                </Text>
                {c.extra}
              </Flex>
            ))}
          </Flex>
        </Flex>
      </Grid>
      {children}
    </Surface>
  );
}
