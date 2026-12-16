import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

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
              <Box asChild textStyle="caption">
                <AvatarFallback>{userName.slice(0, 2)}</AvatarFallback>
              </Box>
            </Avatar>
          </Box>
          <TextLink
            variant="quiet"
            asChild
            truncate
            textStyle="bodyStrong"
            tone="default"
          >
            <Link href={`/rivals/${userId}`}>{userName}</Link>
          </TextLink>
        </Flex>
        <Text textStyle="label" tone="muted" whitespace="nowrap">
          {totalCount}
          {t("dashboard.songUnit")}
        </Text>
      </Flex>

      <Swatch
        paint="track"
        shape="bar"
        position="relative"
        h={5}
        w="full"
        overflow="hidden"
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
                <Text textStyle="label" tone="onAccent">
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
                <Text textStyle="label" tone="onAccent">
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
                <Text textStyle="label" tone="onAccent">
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
            textStyle="label"
            tone="warning"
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
            textStyle="label"
            tone="primary"
          >
            {lose}
          </Text>
        )}
      </Swatch>
    </Flex>
  );
};

export default RivalComparisonRow;
