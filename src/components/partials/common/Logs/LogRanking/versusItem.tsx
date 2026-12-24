import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { clickableProps } from "@/utils/common/clickableProps";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import SongHead from "./songHead";

export interface VersusOpponent {
  key: string;
  name: ReactNode;
  score: number;
  /** 自分の EX スコアから相手の EX スコアを引いた値 */
  diff: number;
}

interface VersusItemProps {
  item: BatchDetailItem;
  opponents: VersusOpponent[];
  isSharing?: boolean;
  /** EX スコアの下に添える順位の変化等 */
  note?: ReactNode;
  onClick: () => void;
}

/** 更新した曲と、比べた相手（ライバル・過去の自分）ごとの差。相手は 1 行に 1 人（1 バージョン）ずつ並べる */
const VersusItem = ({
  item,
  opponents,
  isSharing,
  note,
  onClick,
}: VersusItemProps) => {
  const { current, previous } = item;
  return (
    <Surface
      {...clickableProps(onClick)}
      variant="divided"
      interactive
      display="flex"
      direction="col"
      gap={2}
      padX="lg"
      padY="md"
    >
      <Flex align="center" justify="between" gap={3}>
        <SongHead item={item} isSharing={isSharing} />
        <Flex direction="col" align="end" shrink={0} numeric>
          <Flex align="center" gap={1}>
            {previous && (
              <>
                <Text textStyle="body" tone="muted">
                  {previous.exScore}
                </Text>
                <Box as={ChevronRight} h={3} w={3} tone="subtle" aria-hidden />
              </>
            )}
            <Text textStyle="title" tone="default">
              {current.exScore}
            </Text>
          </Flex>
          {note}
        </Flex>
      </Flex>

      <Surface
        variant="callout"
        display="flex"
        direction="col"
        gap={1}
        padX="md"
        padY="sm"
      >
        {opponents.map((o) => (
          <Flex key={o.key} align="center" gap={3}>
            <Text
              textStyle="bodyStrong"
              tone="default"
              truncate
              flex={1}
              minW={0}
            >
              {o.name}
            </Text>
            <Text textStyle="body" numeric tone="muted">
              {o.score}
            </Text>
            <Text
              minW={10}
              textAlign="right"
              textStyle="heading"
              numeric
              tone={o.diff > 0 ? "primary" : o.diff < 0 ? "danger" : "muted"}
            >
              {o.diff > 0 ? "+" : ""}
              {o.diff}
            </Text>
          </Flex>
        ))}
      </Surface>
    </Surface>
  );
};

export default VersusItem;
