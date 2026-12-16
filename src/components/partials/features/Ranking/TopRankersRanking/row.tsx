import { memo } from "react";
import { Lock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TopRankersRankingEntry } from "@/types/users/ranking";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface TopRankersRankingRowProps {
  entry: TopRankersRankingEntry;
  onClick?: (userId: string) => void;
}

const TopRankersRankingRowComponent = ({
  entry,
  onClick,
}: TopRankersRankingRowProps) => {
  const { t } = useTranslation();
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
        {!isPrivate && entry.arenaClass && (
          <ArenaClassBadge arenaClass={entry.arenaClass} size="sm" />
        )}
      </Box>

      <Flex shrink={0} direction="col" align="center">
        <Text mb={0.5} fontSize="2xs" leading="none" color="bpim-muted">
          {t("ranking.topRankers.holdCount")}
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
          {entry.holdCount.toLocaleString()}
        </Flex>
      </Flex>
    </Flex>
  );
};

const TopRankersRankingRow = memo(TopRankersRankingRowComponent);

export default TopRankersRankingRow;
