"use client";

import { SongWithRival, TargetComparison } from "@/types/songs/score";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { clickableProps } from "@/utils/common/clickableProps";
import ScoreLine from "@/components/partials/common/Rivals/ScoreLine";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import SongTendencyBar from "@/components/ui/complex/iidx/song-tendency-bar/song-tendency-bar";

const signed = (v: number, digits = 0) =>
  `${v > 0 ? "+" : ""}${v.toFixed(digits)}`;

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

const RivalSongItem = ({
  song,
  onClick,
  labels,
}: {
  song: SongWithRival;
  onClick: () => void;
  /** 複数ターゲット比較時の各ターゲット名。1 件以下なら RIVAL と出す */
  labels?: string[];
}) => {
  const isMulti = !!labels && labels.length > 1 && !!song.targets;
  const comparisons: TargetComparison[] = isMulti
    ? song.targets!
    : [{ rival: song.rival, exDiff: song.exDiff, bpiDiff: song.bpiDiff }];

  return (
    <Surface
      {...clickableProps(onClick)}
      variant="plain"
      interactive
      display="flex"
      direction="col"
      gap={2}
      padding="md"
      w="full"
    >
      <Grid cols={{ base: 1, lg: 2 }} gapX={8} gapY={2} align="center">
        <Flex align="center" justify="between" gap={3}>
          <SongInfo song={song} />
          {!isMulti && song.exDiff != null && Number.isFinite(song.exDiff) && (
            <Flex direction="col" align="end" shrink={0} numeric>
              <Text
                textStyle="display"
                tone={song.exDiff >= 0 ? "primary" : "default"}
              >
                {signed(song.exDiff)}
              </Text>
              {song.bpiDiff != null && Number.isFinite(song.bpiDiff) && (
                <Text textStyle="label" tone="muted">
                  BPI {signed(song.bpiDiff, 2)}
                </Text>
              )}
            </Flex>
          )}
        </Flex>
        <Flex direction="col" gap={1}>
          <ScoreLine
            label="YOU"
            tone="primary"
            ex={song.exScore}
            bpi={song.bpi}
            clearState={song.clearState}
            withDiff={isMulti}
          />
          {comparisons.map((c, i) => (
            <ScoreLine
              key={i}
              label={isMulti ? `RIVAL${i + 1} ${labels[i]}` : "RIVAL"}
              tone="warning"
              ex={c.rival?.exScore}
              bpi={c.rival?.bpi}
              clearState={c.rival?.clearState}
              withDiff={isMulti}
              diff={isMulti ? { ex: c.exDiff, bpi: c.bpiDiff } : undefined}
            />
          ))}
        </Flex>
      </Grid>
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
