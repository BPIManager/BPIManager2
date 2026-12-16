import { memo } from "react";
import { Lock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { TowerRankingEntry } from "@/types/users/ranking";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

interface TowerRankingRowProps {
  entry: TowerRankingEntry;
  onClick?: (userId: string) => void;
}

const TowerRankingRowComponent = ({ entry, onClick }: TowerRankingRowProps) => {
  const isPrivate = entry.isPublic === 0 && !entry.isSelf;
  const isClickable = !isPrivate && !!onClick;

  return (
    <Flex
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? () => onClick(entry.userId) : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") onClick(entry.userId);
            }
          : undefined
      }
      align="center"
      gap={2}
      rounded="lg"
      border
      padX="md"
      padY="sm"
      transition="colors"
      borderColor={entry.isSelf ? "bpim-primary/50" : "bpim-border"}
      bg={entry.isSelf ? "bpim-primary/10" : "bpim-surface-2/40"}
      opacity={isPrivate ? 50 : undefined}
      cursor={isClickable ? "pointer" : undefined}
      _hover={{ bg: isClickable ? "bpim-overlay/60" : undefined }}
    >
      <Text
        w={7}
        shrink={0}
        textAlign="right"
        textStyle="bodyStrong"
        numeric
        tone="muted"
      >
        #{entry.rank}
      </Text>

      {isPrivate ? (
        <Surface
          display="flex"
          shape="pill"
          h={7}
          w={7}
          shrink={0}
          align="center"
          justify="center"
        >
          <Box as={Lock} h={3} w={3} tone="muted" />
        </Surface>
      ) : (
        <Box asChild h={7} w={7} shrink={0}>
          <Avatar frame="bordered">
            <AvatarImage src={entry.profileImage ?? ""} loading="lazy" />
            <Box asChild textStyle="caption">
              <AvatarFallback>{entry.userName.slice(0, 2)}</AvatarFallback>
            </Box>
          </Avatar>
        </Box>
      )}

      <Box minW={0} flex={1}>
        <Text
          display="block"
          truncate
          textStyle="bodyStrong"
          tone={entry.isSelf ? "primary" : "default"}
        >
          {isPrivate ? "非公開ユーザー" : entry.userName}
        </Text>
        {!isPrivate && entry.iidxId && (
          <Text textStyle="caption" tone="muted">
            {entry.iidxId}
          </Text>
        )}
      </Box>

      <Flex align="center" gap={1} shrink={0}>
        <Flex gap={0.5} direction="col" align="center">
          <Text textStyle="caption" tone="muted">
            合計
          </Text>
          <Surface
            display="inline-flex"
            padding="xs"
            minW={11}
            align="center"
            justify="center"
            textStyle="bodyStrong"
            numeric
            tone="default"
          >
            {entry.totalCount.toLocaleString()}
          </Surface>
        </Flex>
        <Flex gap={0.5} direction="col" align="center">
          <Text textStyle="caption" tone="muted">
            鍵盤
          </Text>
          <Surface
            display="inline-flex"
            variant="accent"
            padding="xs"
            minW={11}
            align="center"
            justify="center"
            textStyle="bodyStrong"
            numeric
            tone="primary"
          >
            {entry.keyCount.toLocaleString()}
          </Surface>
        </Flex>
        <Flex gap={0.5} direction="col" align="center">
          <Text textStyle="caption" tone="muted">
            スクラッチ
          </Text>
          <Surface
            display="inline-flex"
            variant="warning"
            padding="xs"
            minW={11}
            align="center"
            justify="center"
            textStyle="bodyStrong"
            numeric
            tone="warning"
          >
            {entry.scratchCount.toLocaleString()}
          </Surface>
        </Flex>
      </Flex>
    </Flex>
  );
};

const TowerRankingRow = memo(TowerRankingRowComponent);

export default TowerRankingRow;
