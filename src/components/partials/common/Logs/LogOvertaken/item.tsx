import { OvertakenRivalInfo } from "@/types/logs/overtaken";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronRight } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { clickableProps } from "@/utils/common/clickableProps";
import { Badge } from "@/components/ui/badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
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
    <Surface
      {...clickableProps(onClick)}
      variant="ghost"
      interactive
      shape="square"
      display="flex"
      w="full"
      pad="lg"
      cursor="pointer"
      direction="col"
      gap={3}
      group
    >
      <Flex align="center" justify="between" w="full">
        <Flex direction="col" align="start" gap={1} flex={1} minW={0}>
          <Text textStyle="heading" tone="default" truncate w="full">
            {item.title}
          </Text>
          <Flex align="center" gap={2}>
            <Surface
              as="span"
              variant="tint"
              padding="xs"
              textStyle="label"
              tone="muted"
            >
              {String(item.difficulty || "").slice(0, 1)}
            </Surface>
            <Text textStyle="label" numeric tone="subtle">
              ☆{item.level}
            </Text>
            {isNew && <Badge size="sm">NEW</Badge>}
          </Flex>
        </Flex>

        <Grid cols={2} align="center" gapX={4} gapY={0.5} shrink={0}>
          <Flex
            align="center"
            gap={1.5}
            textStyle="body"
            numeric
            tone="muted"
            justify="end"
          >
            <Text textStyle="strong">{previous?.exScore || 0}</Text>
            <Box as={ChevronRight} w={3} h={3} />
            <Text textStyle="title" tone="default">
              {current.exScore}
            </Text>
          </Flex>
          <Box asChild minW={12.5}>
            <Badge>+{scoreDiff}</Badge>
          </Box>
          {rivalRankInfo && (
            <>
              <Flex
                align="center"
                gap={1}
                textStyle="body"
                numeric
                justify="end"
              >
                <Text tone="muted">
                  {rivalRankInfo.myRankBefore}
                  {t("logs.rank.rankUnit")}
                </Text>
                <Box
                  as={ChevronRight}
                  w={2.5}
                  h={2.5}
                  textStyle="body"
                  tone="subtle"
                />
                <Text textStyle="strong" tone="warning">
                  {rivalRankInfo.myRankAfter}
                  {t("logs.rank.rankUnit")}
                </Text>
              </Flex>
              <Text textStyle="body" numeric tone="muted" textAlign="center">
                {tFormat("logs.rank.totalRivalsOf", {
                  count: rivalRankInfo.totalRivals + 1,
                })}
              </Text>
            </>
          )}
        </Grid>
      </Flex>

      {hasOvertaken && (
        <Surface
          variant="callout"
          display="flex"
          direction="col"
          gap={2}
          padL="md"
          padY="sm"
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
                  padR="sm"
                >
                  <Flex align="center" gap={2}>
                    <Box asChild h={5} w={5}>
                      <Avatar frame="bordered">
                        <AvatarImage
                          src={rival.rivalProfileImage ?? undefined}
                        />
                        <Box asChild textStyle="caption">
                          <AvatarFallback>
                            {rival.rivalName.slice(0, 2)}
                          </AvatarFallback>
                        </Box>
                      </Avatar>
                    </Box>
                    <Text textStyle="bodyStrong" tone="default">
                      {rival.rivalName}
                    </Text>
                  </Flex>

                  <Flex align="center" gap={3} numeric>
                    <Text textStyle="body" tone="muted">
                      {rival.rivalScore}
                    </Text>
                    <Box
                      textStyle="bodyStrong"
                      tone="warning"
                      minW={10}
                      textAlign="right"
                    >
                      <Text textStyle="caption" mr={0.5} dim="light">
                        +
                      </Text>
                      {current.exScore - rival.rivalScore}
                    </Box>
                  </Flex>
                </Flex>
              ))}
          </Flex>
        </Surface>
      )}
    </Surface>
  );
};

export default OvertakeRankItem;
