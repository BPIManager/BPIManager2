import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface RivalComparisonRowProps {
  rival: {
    userId: string;
    userName: string;
    profileImage?: string | null;
    stats: {
      win: number;
      lose: number;
      draw: number;
      totalCount: number;
    };
  };
}

const RivalComparisonRow = ({ rival }: RivalComparisonRowProps) => {
  const { t } = useTranslation();
  const { userName, profileImage, userId } = rival;
  const { win, lose, draw, totalCount } = rival.stats;

  const winRate = totalCount > 0 ? (win / totalCount) * 100 : 0;
  const drawRate = totalCount > 0 ? (draw / totalCount) * 100 : 0;
  const loseRate = totalCount > 0 ? (lose / totalCount) * 100 : 0;

  return (
    <Flex direction="col" gap={1}>
      <Flex align="center" justify="between">
        <Flex align="center" gap={2} minW={0}>
          <Box asChild h={5} w={5}>
            <Avatar>
              <AvatarImage src={profileImage || ""} alt={userName} />
              <Box asChild fontSize="2xs">
                <AvatarFallback>{userName.slice(0, 2)}</AvatarFallback>
              </Box>
            </Avatar>
          </Box>
          <Box
            asChild
            truncate
            fontSize="xs"
            fontWeight="bold"
            color="bpim-text"
            transition="colors"
            _hover={{ color: "bpim-primary" }}
          >
            <Link href={`/rivals/${userId}`}>{userName}</Link>
          </Box>
        </Flex>
        <Text
          fontSize="2xs"
          fontWeight="bold"
          color="bpim-muted"
          whitespace="nowrap"
        >
          {totalCount}
          {t("dashboard.songUnit")}
        </Text>
      </Flex>

      <Box
        position="relative"
        h={5}
        w="full"
        overflow="hidden"
        rounded="sm"
        bg="bpim-surface-2/60"
      >
        <Flex h="full" w="full" align="center" gap={0}>
          <Box
            position="relative"
            h="full"
            bg="bpim-primary"
            transition="all"
            duration={1000}
            ease="out"
            style={{ width: `${winRate}%` }}
          >
            {winRate > 10 && (
              <Flex h="full" align="center" justify="center">
                <Text fontSize="2xs" fontWeight="bold" color="white">
                  {win}
                </Text>
              </Flex>
            )}
          </Box>

          <Box
            position="relative"
            h="full"
            bg="bpim-overlay"
            transition="all"
            duration={1000}
            ease="out"
            style={{ width: `${drawRate}%` }}
          >
            {drawRate > 15 && (
              <Flex h="full" align="center" justify="center">
                <Text fontSize="2xs" fontWeight="bold" color="white">
                  {draw}
                </Text>
              </Flex>
            )}
          </Box>

          <Box
            position="relative"
            h="full"
            bg="bpim-danger"
            transition="all"
            duration={1000}
            ease="out"
            style={{ width: `${loseRate}%` }}
          >
            {loseRate > 10 && (
              <Flex h="full" align="center" justify="center">
                <Text fontSize="2xs" fontWeight="bold" color="white">
                  {lose}
                </Text>
              </Flex>
            )}
          </Box>
        </Flex>

        {winRate <= 10 && win > 0 && (
          <Text
            pointerEvents="none"
            position="absolute"
            left={0.5}
            top="1/2"
            translateY="-1/2"
            fontSize="2xs"
            fontWeight="bold"
            color="yellow-400"
          >
            {win}
          </Text>
        )}
        {loseRate <= 10 && lose > 0 && (
          <Text
            pointerEvents="none"
            position="absolute"
            right={0.5}
            top="1/2"
            translateY="-1/2"
            fontSize="2xs"
            fontWeight="bold"
            color="bpim-primary"
          >
            {lose}
          </Text>
        )}
      </Box>
    </Flex>
  );
};

export default RivalComparisonRow;
