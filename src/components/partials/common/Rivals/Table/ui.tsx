"use client";

import { Fragment } from "react";

import { SongWithRival, TargetComparison } from "@/types/songs/score";
import { getLampClass } from "@/components/partials/common/Table/ui";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { clickableProps } from "@/utils/common/clickableProps";
import Box from "@/components/ui/complex/box/box";
import Flex from "@/components/ui/complex/box/flex";
import Grid from "@/components/ui/complex/box/grid";
import Text from "@/components/ui/complex/box/text";

const f = (val: number | null | undefined, p?: number) => {
  if (val === null || val === undefined || !Number.isFinite(val)) return "---";
  return p !== undefined ? val.toFixed(p) : val.toString();
};

const SongInfo = ({ song }: { song: SongWithRival }) => (
  <Flex direction="col" align="start" gap={1} minW={0} w="full">
    <Text
      as="h3"
      fontSize="sm"
      fontWeight="bold"
      color="bpim-text"
      truncate
      leading="tight"
      w="full"
    >
      {song.title}
    </Text>
    <Flex align="center" gap={2}>
      <Flex
        w={8}
        h={4.5}
        align="center"
        justify="center"
        rounded="sm"
        bg={!diffColors[song.difficulty] ? "bpim-surface-2" : undefined}
        className={diffColors[song.difficulty]}
      >
        <Text fontSize="xs" fontWeight="bold" color="white" leading="none">
          {song.difficultyLevel}
        </Text>
      </Flex>
      <Text fontSize="xs" fontWeight="bold" color="bpim-muted" leading="none">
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
      transition="opacity"
      opacity={!hasDiff ? 10 : undefined}
    >
      <Text fontSize="2xs" fontWeight="bold" color="bpim-subtle">
        DIFF
      </Text>
      <Text
        fontWeight="bold"
        leading="none"
        fontSize="xs"
        color={
          (exDiff ?? 0) > 0
            ? "bpim-success"
            : (exDiff ?? 0) < 0
              ? "bpim-danger"
              : "bpim-muted"
        }
      >
        {(exDiff ?? 0) > 0 ? `+${exDiff}` : (exDiff ?? "---")}
      </Text>
      <Text
        fontSize="2xs"
        fontWeight="bold"
        leading="none"
        mt={0.5}
        color={
          (bpiDiff ?? 0) > 0
            ? "green-300"
            : (bpiDiff ?? 0) < 0
              ? "red-300"
              : "bpim-subtle"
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
    <Flex
      position="relative"
      direction="col"
      justify="center"
      px={5}
      bg={isRival ? "bpim-bg/40" : undefined}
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

      <Text fontSize="2xs" fontWeight="bold" mb={1} className={colorClass}>
        {label}
      </Text>
      <Flex align="baseline" gap={4} fontFamily="mono">
        <Flex direction="col" align={isRival ? "start" : "end"}>
          <Text fontSize="2xs" color="bpim-muted">
            EX
          </Text>
          <Text
            fontSize="sm"
            fontWeight="bold"
            color="bpim-text"
            leading="none"
          >
            {f(ex)}
          </Text>
        </Flex>
        <Flex direction="col" align={isRival ? "start" : "end"}>
          <Text fontSize="2xs" color="bpim-muted">
            BPI
          </Text>
          <Text
            fontSize="sm"
            fontWeight="bold"
            color="bpim-text"
            leading="none"
          >
            {f(bpi, 2)}
          </Text>
        </Flex>
      </Flex>
    </Flex>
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
        <Box w={0.75} h={2.5} rounded="full" className={lampClass} />
        <Text
          fontSize="2xs"
          fontWeight="bold"
          color={label === "YOU" ? "bpim-primary" : "bpim-warning"}
        >
          {label}
        </Text>
      </Flex>
      <Flex direction="col" align={align === "end" ? "end" : "start"}>
        <Text
          fontSize="sm"
          fontWeight="bold"
          color="bpim-text"
          leading="none"
          fontFamily="mono"
        >
          {f(ex)}
        </Text>
        <Text fontSize="2xs" color="bpim-muted" fontFamily="mono" mt={0.5}>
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
    <Box
      {...clickableProps(onClick)}
      group
      position="relative"
      w="full"
      cursor="pointer"
      borderB
      borderColor="bpim-border"
      bg="bpim-surface"
      transition="colors"
      _hover={{ bg: "bpim-overlay/50" }}
    >
      <Box
        display={{ base: "hidden", lg: "grid" }}
        h={17}
        align="stretch"
        style={{ gridTemplateColumns: desktopCols }}
      >
        <Flex align="center" px={4} minW={0}>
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
        py={4}
        px={3}
      >
        <Box mb={3}>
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
              <DiffBox
                exDiff={c.exDiff ?? null}
                bpiDiff={c.bpiDiff ?? null}
              />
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
    </Box>
  );
};

export default RivalSongItem;
