import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { Badge } from "@/components/ui/badge";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

/** 更新ログの曲の行に共通の、曲名と難易度。children は難易度の横に並べる */
const SongHead = ({
  item,
  isSharing,
  children,
}: {
  item: BatchDetailItem;
  /** 画像に写すときは、長い曲名を省略せず 2 行まで出す */
  isSharing?: boolean;
  children?: React.ReactNode;
}) => {
  const { t } = useTranslation();
  const difficulty = String(item.difficulty || "").toUpperCase();
  return (
    <Flex direction="col" gap={1} flex={1} minW={0}>
      <Text
        textStyle="heading"
        tone="default"
        truncate={!isSharing || undefined}
        lineClamp={isSharing ? 2 : undefined}
      >
        {item.title}
      </Text>
      <Flex align="center" gap={1.5} minW={0}>
        <DifficultyChip difficulty={difficulty} shape="tag">
          {difficulty.slice(0, 1)}
        </DifficultyChip>
        <Text textStyle="label" numeric tone="muted" shrink={0}>
          ☆{item.level}
        </Text>
        {!item.previous && (
          <Badge size="sm" variant="secondary">
            {t("logs.rank.newBadge")}
          </Badge>
        )}
        {children}
      </Flex>
    </Flex>
  );
};

export default SongHead;
