import { memo } from "react";
import { Lock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import type { RankingEntry } from "@/types/users/ranking";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface RankingRowProps {
  entry: RankingEntry;
  onClick?: (userId: string) => void;
  style?: React.CSSProperties;
}

const RankingRowComponent = ({ entry, onClick, style }: RankingRowProps) => {
  const isPrivate = entry.isPublic === 0 && !entry.isSelf;
  const bpiStyle = getBpiColorStyle(entry.totalBpi);

  const inner = (
    <Flex
      align="center"
      gap={3}
      rounded="lg"
      border
      px={3}
      py={2.5}
      transition="colors"
      borderColor={entry.isSelf ? "bpim-primary/50" : "bpim-border"}
      bg={entry.isSelf ? "bpim-primary/10" : "bpim-surface-2/40"}
      opacity={isPrivate ? 50 : undefined}
      _hover={{
        bg: !isPrivate && !entry.isSelf ? "bpim-overlay/50" : undefined,
      }}
    >
      <Text
        w={8}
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
          h={8}
          w={8}
          shrink={0}
          align="center"
          justify="center"
          rounded="full"
          border
          borderColor="bpim-border"
          bg="bpim-surface-2/60"
        >
          <Box as={Lock} h={3.5} w={3.5} color="bpim-muted" />
        </Flex>
      ) : (
        <Box asChild h={8} w={8} shrink={0} border borderColor="bpim-border">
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
        {!isPrivate && entry.arenaClass && (
          <ArenaClassBadge arenaClass={entry.arenaClass} size="sm" />
        )}
      </Box>

      <Flex
        inline
        minW={18}
        align="center"
        justify="center"
        rounded="sm"
        border
        px={2}
        py={0.5}
        fontFamily="mono"
        fontSize="xs"
        fontWeight="bold"
        style={{
          borderColor: bpiStyle.bg,
          backgroundColor: `${bpiStyle.bg}22`,
        }}
      >
        {entry.totalBpi.toFixed(2)}
      </Flex>
    </Flex>
  );

  if (isPrivate) {
    return (
      <Box style={style} w="full">
        {inner}
      </Box>
    );
  }

  return (
    <Box
      as="button"
      type="button"
      w="full"
      textAlign="left"
      style={style}
      onClick={onClick ? () => onClick(entry.userId) : undefined}
    >
      {inner}
    </Box>
  );
};

const RankingRow = memo(RankingRowComponent);

export default RankingRow;
