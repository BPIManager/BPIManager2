import { memo } from "react";
import { Lock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { TowerRankingEntry } from "@/types/users/ranking";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
      px={3}
      py={2}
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
        fontFamily="mono"
        fontSize="xs"
        fontWeight="bold"
        color="bpim-muted"
      >
        #{entry.rank}
      </Text>

      {isPrivate ? (
        <Flex
          h={7}
          w={7}
          shrink={0}
          align="center"
          justify="center"
          rounded="full"
          border
          borderColor="bpim-border"
          bg="bpim-surface-2/60"
        >
          <Box as={Lock} h={3} w={3} color="bpim-muted" />
        </Flex>
      ) : (
        <Box asChild h={7} w={7} shrink={0} border borderColor="bpim-border">
          <Avatar>
            <AvatarImage src={entry.profileImage ?? ""} loading="lazy" />
            <Box asChild fontSize="2xs">
              <AvatarFallback>{entry.userName.slice(0, 2)}</AvatarFallback>
            </Box>
          </Avatar>
        </Box>
      )}

      <Box minW={0} flex={1}>
        <Text
          display="block"
          truncate
          fontSize="xs"
          fontWeight="bold"
          color={entry.isSelf ? "bpim-primary" : "bpim-text"}
        >
          {isPrivate ? "非公開ユーザー" : entry.userName}
        </Text>
        {!isPrivate && entry.iidxId && (
          <Text fontSize="2xs" color="bpim-muted">
            {entry.iidxId}
          </Text>
        )}
      </Box>

      <Flex align="center" gap={1} shrink={0}>
        <Flex direction="col" align="center">
          <Text fontSize="2xs" color="bpim-muted" leading="none" mb={0.5}>
            合計
          </Text>
          <Flex
            inline
            minW={11}
            align="center"
            justify="center"
            rounded="sm"
            border
            borderColor="bpim-border"
            bg="bpim-overlay/40"
            px={1.5}
            py={0.5}
            fontFamily="mono"
            fontSize="xs"
            fontWeight="bold"
            color="bpim-text"
          >
            {entry.totalCount.toLocaleString()}
          </Flex>
        </Flex>
        <Flex direction="col" align="center">
          <Text fontSize="2xs" color="bpim-muted" leading="none" mb={0.5}>
            鍵盤
          </Text>
          <Flex
            inline
            minW={11}
            align="center"
            justify="center"
            rounded="sm"
            border
            borderColor="bpim-primary"
            bg="bpim-overlay/40"
            px={1.5}
            py={0.5}
            fontFamily="mono"
            fontSize="xs"
            fontWeight="bold"
            color="bpim-primary"
          >
            {entry.keyCount.toLocaleString()}
          </Flex>
        </Flex>
        <Flex direction="col" align="center">
          <Text fontSize="2xs" color="bpim-muted" leading="none" mb={0.5}>
            スクラッチ
          </Text>
          <Flex
            inline
            minW={11}
            align="center"
            justify="center"
            rounded="sm"
            border
            borderColor="bpim-warning"
            bg="bpim-overlay/40"
            px={1.5}
            py={0.5}
            fontFamily="mono"
            fontSize="xs"
            fontWeight="bold"
            color="bpim-warning"
          >
            {entry.scratchCount.toLocaleString()}
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
};

const TowerRankingRow = memo(TowerRankingRowComponent);

export default TowerRankingRow;
