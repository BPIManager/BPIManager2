"use client";

import { Fragment } from "react";

import { SongWithRival, TargetComparison } from "@/types/songs/score";
import { getLampClass } from "@/components/partials/common/Table/ui";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { clickableProps } from "@/utils/common/clickableProps";
import Box from "@/components/ui/complex/layout/box/box";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import SongTendencyBar from "@/components/partials/common/Songs/SongTendencyBar";

const f = (val: number | null | undefined, p?: number) => {
  if (val === null || val === undefined || !Number.isFinite(val)) return "---";
  return p !== undefined ? val.toFixed(p) : val.toString();
};

const SongInfo = ({ song }: { song: SongWithRival }) => (
  <Flex direction="col" align="start" gap={1} minW={0} w="full">
    <Text as="h3" textStyle="heading" tone="default" truncate w="full">
      {song.title}
    </Text>
    <Flex align="center" gap={2}>
      <DifficultyChip difficulty={song.difficulty} shape="level">
        {song.difficultyLevel}
      </DifficultyChip>
      <Text textStyle="bodyStrong" tone="muted">
        {song.difficulty.charAt(0)}
      </Text>
    </Flex>
  </Flex>
);

interface DiffBoxProps {
  exDiff: number | null;
  bpiDiff: number | null;
}

const DiffBox = ({ exDiff, bpiDiff }: DiffBoxProps) => {
  const hasDiff = exDiff !== null && Number.isFinite(exDiff);
  return (
    <Flex
      direction="col"
      align="center"
      justify="center"
      gap={0}
      dim={!hasDiff ? "max" : undefined}
    >
      <Text textStyle="label" tone="subtle">
        DIFF
      </Text>
      <Text
        textStyle="bodyStrong"
        tone={
          (exDiff ?? 0) > 0 ? "success" : (exDiff ?? 0) < 0 ? "danger" : "muted"
        }
      >
        {(exDiff ?? 0) > 0 ? `+${exDiff}` : (exDiff ?? "---")}
      </Text>
      <Text
        textStyle="label"
        tone={
          (bpiDiff ?? 0) > 0
            ? "success"
            : (bpiDiff ?? 0) < 0
              ? "danger"
              : "subtle"
        }
      >
        {(bpiDiff ?? 0) > 0
          ? `+${bpiDiff!.toFixed(2)}`
          : (bpiDiff?.toFixed(2) ?? "---")}
      </Text>
    </Flex>
  );
};

interface ScoreBoxProps {
  label: string;
  ex: number | null;
  bpi: number | null;
  clearState: string | null;
  colorClass?: string;
  isRival?: boolean;
}

const ScoreBox = ({
  label,
  ex,
  bpi,
  clearState,
  colorClass,
  isRival,
}: ScoreBoxProps) => {
  const lampClass = getLampClass(clearState);
  return (
    <Surface
      variant="ghost"
      shape="square"
      display="flex"
      gap={1}
      position="relative"
      direction="col"
      justify="center"
      padX="lg"
      align={isRival ? "start" : "end"}
    >
      <Box
        position="absolute"
        top={0}
        bottom={0}
        w={0.75}
        left={isRival ? 0 : undefined}
        right={isRival ? undefined : 0}
        className={lampClass}
      />

      <Text textStyle="label" className={colorClass}>
        {label}
      </Text>
      <Flex align="baseline" gap={4} numeric>
        <Flex direction="col" align={isRival ? "start" : "end"}>
          <Text textStyle="caption" tone="muted">
            EX
          </Text>
          <Text textStyle="heading" tone="default">
            {f(ex)}
          </Text>
        </Flex>
        <Flex direction="col" align={isRival ? "start" : "end"}>
          <Text textStyle="caption" tone="muted">
            BPI
          </Text>
          <Text textStyle="heading" tone="default">
            {f(bpi, 2)}
          </Text>
        </Flex>
      </Flex>
    </Surface>
  );
};

interface MobileScoreViewProps {
  label: string;
  ex: number | null;
  bpi: number | null;
  clearState: string | null;
  align?: string;
}

const MobileScoreView = ({
  label,
  ex,
  bpi,
  clearState,
  align,
}: MobileScoreViewProps) => {
  const lampClass = getLampClass(clearState);
  return (
    <Flex
      direction="col"
      gap={1}
      flex={1}
      minW={0}
      align={align === "end" ? "end" : "start"}
    >
      <Flex align="center" gap={2}>
        <Swatch
          paint="data"
          as="div"
          display="block"
          w={0.75}
          h={2.5}
          className={lampClass}
        />
        <Text textStyle="label" tone={label === "YOU" ? "primary" : "warning"}>
          {label}
        </Text>
      </Flex>
      <Flex gap={0.5} direction="col" align={align === "end" ? "end" : "start"}>
        <Text textStyle="heading" numeric tone="default">
          {f(ex)}
        </Text>
        <Text textStyle="caption" numeric tone="muted">
          {f(bpi, 1)}
        </Text>
      </Flex>
    </Flex>
  );
};

const DESKTOP_YOU_COL = "140px";
const DESKTOP_TARGET_COLS = "100px 140px";
const MOBILE_TARGET_COLS = "80px minmax(0,1fr)";

/** ターゲット数に応じた、行の最小幅(px)。これより画面が狭いと呼び出し側で横スクロールさせる */
export const rivalRowMinWidth = (targetCount: number) => ({
  desktop: 180 + 140 + 240 * targetCount,
  mobile: 120 + 120 * targetCount + 80 * targetCount,
});

const RivalSongItem = ({
  song,
  onClick,
  labels,
}: {
  song: SongWithRival;
  onClick: () => void;
  /** 複数ターゲット比較時の各ターゲット名（2件以上で RIVAL1, RIVAL2... 表示になる） */
  labels?: string[];
}) => {
  const isMulti = !!labels && labels.length > 1 && !!song.targets;
  const comparisons: TargetComparison[] = isMulti
    ? song.targets!
    : [{ rival: song.rival, exDiff: song.exDiff, bpiDiff: song.bpiDiff }];
  const labelOf = (i: number) => (isMulti ? `RIVAL${i + 1}` : "RIVAL");
  const desktopCols = `minmax(180px,1fr) ${DESKTOP_YOU_COL}${comparisons.map(() => ` ${DESKTOP_TARGET_COLS}`).join("")}`;
  const mobileCols = `minmax(0,1fr)${comparisons.map(() => ` ${MOBILE_TARGET_COLS}`).join("")}`;

  return (
    <Surface
      {...clickableProps(onClick)}
      variant="striped"
      interactive
      group
      position="relative"
      w="full"
    >
      <Box
        display={{ base: "hidden", lg: "grid" }}
        h={17}
        align="stretch"
        style={{ gridTemplateColumns: desktopCols }}
      >
        <Flex align="center" padX="lg" minW={0}>
          <SongInfo song={song} />
        </Flex>
        <ScoreBox
          label="YOU"
          ex={song.exScore}
          bpi={song.bpi ?? null}
          clearState={song.clearState}
          colorClass="text-bpim-primary"
        />
        {comparisons.map((c, i) => (
          <Fragment key={i}>
            <DiffBox exDiff={c.exDiff ?? null} bpiDiff={c.bpiDiff ?? null} />
            <ScoreBox
              label={labelOf(i)}
              ex={c.rival?.exScore ?? null}
              bpi={c.rival?.bpi ?? null}
              clearState={c.rival?.clearState ?? null}
              colorClass="text-bpim-warning"
              isRival
            />
          </Fragment>
        ))}
      </Box>

      <Box
        display={{ base: "flex", lg: "hidden" }}
        direction="col"
        gap={0}
        padX="md"
        padY="lg"
      >
        <Box>
          <SongInfo song={song} />
        </Box>
        <Grid
          align="center"
          gap={2}
          style={{ gridTemplateColumns: mobileCols }}
        >
          <MobileScoreView
            label="YOU"
            ex={song.exScore}
            bpi={song.bpi ?? null}
            clearState={song.clearState}
            align="start"
          />
          {comparisons.map((c, i) => (
            <Fragment key={i}>
              <DiffBox exDiff={c.exDiff ?? null} bpiDiff={c.bpiDiff ?? null} />
              <MobileScoreView
                label={labelOf(i)}
                ex={c.rival?.exScore ?? null}
                bpi={c.rival?.bpi ?? null}
                clearState={c.rival?.clearState ?? null}
                align="end"
              />
            </Fragment>
          ))}
        </Grid>
      </Box>
      {song.tendency && (
        <Box container>
          <SongTendencyBar
            tendency={song.tendency}
            exScore={song.exScore}
            withPredicted={false}
          />
        </Box>
      )}
    </Surface>
  );
};

export default RivalSongItem;
