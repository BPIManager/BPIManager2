import { ChevronRight } from "lucide-react";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { clickableProps } from "@/utils/common/clickableProps";
import RankReach from "@/components/ui/complex/iidx/rank-reach/rank-reach";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import SongHead from "./songHead";

/** ゲージの右端の BPI と目盛りの数（1 目盛り BPI 5） */
const GAUGE_MAX = 100;
const GAUGE_SEGMENTS = 20;

interface RankItemProps {
  item: BatchDetailItem;
  rank: number;
  type: "growth" | "top";
  onClick: () => void;
  isSharing?: boolean;
}

/** BPI・伸び幅の順に並べる 1 曲。1 位だけ値を大きく、カードの色で出す */
const RankItem = ({ item, rank, type, onClick, isSharing }: RankItemProps) => {
  const { current, previous, diff } = item;
  const isGrowth = type === "growth";
  // 初プレイの曲は比べる前の値が無いので、伸び幅でなく出した値を見せる
  const grew = isGrowth && !!previous;
  const value = grew ? `+${diff.bpi.toFixed(2)}` : current.bpi.toFixed(2);

  return (
    <Surface
      {...clickableProps(onClick)}
      variant="divided"
      interactive
      display="flex"
      align="center"
      gap={3}
      padX="lg"
      padY="md"
    >
      <Text
        w={5}
        shrink={0}
        textAlign="center"
        textStyle="title"
        numeric
        tone={rank === 1 ? "primary" : "subtle"}
      >
        {rank}
      </Text>

      <Flex direction="col" gap={2} flex={1} minW={0}>
        <SongHead item={item} isSharing={isSharing}>
          {!isGrowth && item.notes > 0 && (
            <RankReach exScore={current.exScore} maxScore={item.notes * 2} />
          )}
          {isGrowth && (
            <Text textStyle="caption" numeric tone="muted" truncate>
              EX {current.exScore}
              {grew && ` (+${diff.exScore})`}
            </Text>
          )}
        </SongHead>
        {isGrowth && (
          <Text display="block" tone="primary">
            <SegmentGauge
              size="xs"
              segments={GAUGE_SEGMENTS}
              from={previous ? previous.bpi / GAUGE_MAX : undefined}
              value={current.bpi / GAUGE_MAX}
            />
          </Text>
        )}
      </Flex>

      <Flex shrink={0} direction="col" align="end" minW={16} numeric>
        <Text
          textStyle={rank === 1 ? "hero" : "title"}
          tone={rank === 1 ? "primary" : "default"}
        >
          {value}
        </Text>
        {grew ? (
          <Flex align="center" gap={0.5} textStyle="caption" tone="muted">
            {previous.bpi.toFixed(2)}
            <Box as={ChevronRight} h={2.5} w={2.5} aria-hidden />
            {current.bpi.toFixed(2)}
          </Flex>
        ) : (
          <Text textStyle="caption" tone="muted">
            {isGrowth ? "BPI" : `EX ${current.exScore}`}
          </Text>
        )}
      </Flex>
    </Surface>
  );
};

export default RankItem;
