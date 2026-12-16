"use client";

import CompactSongRow from "@/components/ui/complex/iidx/compact-song-row/compact-song-row";
import { RecommendedItem } from "@/types/stats/recommended";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";

interface SimpleRankItemProps {
  item: RecommendedItem;
  rank: number;
  onClick: () => void;
}

const SimpleRankItem = ({ item, rank, onClick }: SimpleRankItemProps) => (
  <CompactSongRow
    title={item.title}
    difficulty={String(item.difficulty || "")}
    difficultyLevel={item.difficultyLevel}
    clearState={item.clearState}
    onClick={onClick}
    leading={
      <Box w={4} shrink={0}>
        <Text
          textStyle="label"
          numeric
          tone="subtle"
          display="block"
          textAlign="center"
        >
          {rank}
        </Text>
      </Box>
    }
    values={[
      { label: "EX", value: item.current.exScore },
      {
        label: "BPI",
        value: (item.current.bpi ?? -15).toFixed(2),
        tone: "primary",
      },
    ]}
  />
);

export default SimpleRankItem;
