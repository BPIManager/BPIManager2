import { ChevronRight } from "lucide-react";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { clickableProps } from "@/utils/common/clickableProps";
import { nextTargetOf } from "@/utils/songs/nextTarget";
import { useNextTarget } from "@/hooks/songs/useNextTarget";
import RankReach from "@/components/ui/complex/iidx/rank-reach/rank-reach";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import TierText, {
  bpiGrowthTier,
  bpiTier,
} from "@/components/ui/complex/iidx/tier-text/tier-text";
import SongHead from "./songHead";

/** ゲージの右端の BPI */
const GAUGE_MAX = 100;

interface RankItemProps {
  item: BatchDetailItem;
  rank: number;
  type: "growth" | "top";
  onClick: () => void;
  isSharing?: boolean;
}

/** BPI・伸び幅の順に並べる 1 曲。値の色は、伸び幅か BPI の高さの段階で変える */
const RankItem = ({ item, rank, type, onClick, isSharing }: RankItemProps) => {
  const { current, previous, diff } = item;
  const target = useNextTarget("bpi");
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
        tone="subtle"
      >
        {rank}
      </Text>

      <Flex direction="col" gap={2} flex={1} minW={0}>
        <SongHead item={item} isSharing={isSharing}>
          {!isGrowth && item.notes > 0 && (
            <RankReach
              exScore={current.exScore}
              maxScore={item.notes * 2}
              target={nextTargetOf(
                current.exScore,
                current.bpi,
                {
                  notes: item.notes,
                  wrScore: item.wrScore ?? null,
                  kaidenAvg: item.kaidenAvg ?? null,
                  coef: item.coef,
                  mu: item.mu,
                  sigma: item.sigma,
                  residualVar: item.residualVar,
                },
                target,
              )}
            />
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
              from={previous ? previous.bpi / GAUGE_MAX : undefined}
              value={current.bpi / GAUGE_MAX}
            />
          </Text>
        )}
      </Flex>

      <Flex shrink={0} direction="col" align="end" minW={16} numeric>
        <TierText
          textStyle="title"
          tier={grew ? bpiGrowthTier(diff.bpi) : bpiTier(current.bpi)}
        >
          {value}
        </TierText>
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
