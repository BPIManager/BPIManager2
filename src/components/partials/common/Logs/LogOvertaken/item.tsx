import { OvertakenRivalInfo } from "@/types/logs/overtaken";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronRight } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { clickableProps } from "@/utils/common/clickableProps";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

interface RankItemProps {
  item: BatchDetailItem;
  onClick: () => void;
}

const OvertakeRankItem = ({ item, onClick }: RankItemProps) => {
  const { t, tFormat } = useTranslation();
  const { current, previous, overtaken = [], rivalRankInfo } = item;

  const scoreDiff = current.exScore - (previous?.exScore || 0);
  const hasOvertaken = overtaken.length > 0;

  if (!hasOvertaken) return null;

  const isNew = !previous;

  return (
    <Flex
      {...clickableProps(onClick)}
      w="full"
      p={4}
      cursor="pointer"
      transition="colors"
      direction="col"
      gap={3}
      group
      _hover={{ bg: "bpim-overlay/50" }}
    >
      <Flex align="center" justify="between" w="full">
        <Flex direction="col" align="start" gap={1} flex={1} minW={0}>
          <Text
            fontSize="sm"
            fontWeight="bold"
            color="bpim-text"
            truncate
            w="full"
          >
            {item.title}
          </Text>
          <Flex align="center" gap={2}>
            <Text
              px={1}
              fontSize="2xs"
              fontWeight="bold"
              bg="bpim-overlay/60"
              color="bpim-muted"
              rounded="sm"
            >
              {String(item.difficulty || "").slice(0, 1)}
            </Text>
            <Text
              fontSize="2xs"
              color="bpim-subtle"
              fontWeight="bold"
              fontFamily="mono"
            >
              ☆{item.level}
            </Text>
            {isNew && (
              <Text
                px={1}
                fontSize="2xs"
                fontWeight="bold"
                bg="purple-600"
                color="white"
                rounded="sm"
                leading="tight"
              >
                NEW
              </Text>
            )}
          </Flex>
        </Flex>

        <Grid cols={2} align="center" gapX={4} gapY={0.5} shrink={0}>
          <Flex
            align="center"
            gap={1.5}
            fontSize="xs"
            color="bpim-muted"
            fontFamily="mono"
            justify="end"
          >
            <Text fontWeight="bold">{previous?.exScore || 0}</Text>
            <Box as={ChevronRight} w={3} h={3} />
            <Text fontWeight="black" color="bpim-text" fontSize="base">
              {current.exScore}
            </Text>
          </Flex>
          <Flex
            minW={12.5}
            align="center"
            justify="center"
            rounded="sm"
            bg="bpim-primary"
            px={2}
            fontSize="xs"
            fontWeight="bold"
            color="bpim-text"
          >
            +{scoreDiff}
          </Flex>
          {rivalRankInfo && (
            <>
              <Flex
                align="center"
                gap={1}
                fontFamily="mono"
                fontSize="xs"
                justify="end"
              >
                <Text color="bpim-muted">
                  {rivalRankInfo.myRankBefore}
                  {t("logs.rank.rankUnit")}
                </Text>
                <Box
                  as={ChevronRight}
                  w={2.5}
                  h={2.5}
                  fontSize="xs"
                  color="bpim-subtle"
                />
                <Text fontWeight="bold" color="yellow-400">
                  {rivalRankInfo.myRankAfter}
                  {t("logs.rank.rankUnit")}
                </Text>
              </Flex>
              <Text
                fontFamily="mono"
                fontSize="xs"
                color="bpim-muted"
                textAlign="center"
              >
                {tFormat("logs.rank.totalRivalsOf", {
                  count: rivalRankInfo.totalRivals + 1,
                })}
              </Text>
            </>
          )}
        </Grid>
      </Flex>

      {hasOvertaken && (
        <Flex
          direction="col"
          gap={2}
          pl={3}
          py={2}
          borderL={2}
          borderColor="yellow-600/50"
          bg="yellow-950/10"
          roundedR="sm"
        >
          <Flex direction="col" gap={1}>
            {overtaken
              .sort(
                (a, b) =>
                  a.myNewScore - a.rivalScore - (b.myNewScore - b.rivalScore),
              )
              .map((rival: OvertakenRivalInfo) => (
                <Flex
                  key={rival.rivalUserId}
                  align="center"
                  justify="between"
                  pr={2}
                >
                  <Flex align="center" gap={2}>
                    <Box asChild h={5} w={5} border borderColor="bpim-border">
                      <Avatar>
                        <AvatarImage
                          src={rival.rivalProfileImage ?? undefined}
                        />
                        <Box asChild fontSize="2xs">
                          <AvatarFallback>
                            {rival.rivalName.slice(0, 2)}
                          </AvatarFallback>
                        </Box>
                      </Avatar>
                    </Box>
                    <Text fontSize="xs" fontWeight="bold" color="bpim-text">
                      {rival.rivalName}
                    </Text>
                  </Flex>

                  <Flex align="center" gap={3} fontFamily="mono">
                    <Text fontSize="xs" color="bpim-muted">
                      {rival.rivalScore}
                    </Text>
                    <Box
                      fontSize="xs"
                      fontWeight="bold"
                      color="yellow-400"
                      minW={10}
                      textAlign="right"
                    >
                      <Text fontSize="2xs" mr={0.5} opacity={80}>
                        +
                      </Text>
                      {current.exScore - rival.rivalScore}
                    </Box>
                  </Flex>
                </Flex>
              ))}
          </Flex>
        </Flex>
      )}
    </Flex>
  );
};

export default OvertakeRankItem;
