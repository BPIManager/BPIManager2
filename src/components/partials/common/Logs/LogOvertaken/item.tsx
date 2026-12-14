import { OvertakenRivalInfo } from "@/types/logs/overtaken";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronRight } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { clickableProps } from "@/utils/common/clickableProps";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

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
    <Stack
      {...clickableProps(onClick)}
      cursor="pointer"
      hoverBackground="overlay-muted"
      transition="colors"
      group
      gap="lg"
      fullWidth
      padding="xl"
    >
      <Inline gap="none" align="center" justify="between" fullWidth>
        <Stack gap="xs" align="start" grow minWidth="0">
          <Text width="full" variant="strong" truncate>
            {item.title}
          </Text>
          <Inline gap="md" align="center">
            <Text
              paddingX="xs"
              className="bg-bpim-overlay/60 rounded-sm"
              variant="inherit"
              size="9px"
              weight="bold"
              color="muted"
              transform="uppercase"
            >
              {String(item.difficulty || "").slice(0, 1)}
            </Text>
            <Text
              variant="inherit"
              size="10px"
              weight="bold"
              color="subtle"
              family="mono"
            >
              ☆{item.level}
            </Text>
            {isNew && (
              <Text
                paddingX="xs"
                className="bg-purple-600 rounded-sm"
                variant="inherit"
                size="8px"
                weight="bold"
                color="white"
                leading="tight"
              >
                NEW
              </Text>
            )}
          </Inline>
        </Stack>

        <Grid gapX="xl" gapY="micro" align="center" columns={2} noShrink>
          <Inline asChild align="center" gap="sm" justify="end">
            <Text as="div" variant="supporting" family="mono">
              <Text variant="inherit" weight="bold">
                {previous?.exScore || 0}
              </Text>
              <ChevronRight className="w-3 h-3" />
              <Text variant="inherit" size="base" weight="black" color="text">
                {current.exScore}
              </Text>
            </Text>
          </Inline>
          <Inline
            asChild
            align="center"
            justify="center"
            radius="sm"
            paddingX="md"
          >
            <Text
              className="min-w-12.5 bg-bpim-primary"
              as="div"
              variant="strong-small"
            >
              +{scoreDiff}
            </Text>
          </Inline>
          {rivalRankInfo && (
            <>
              <Inline
                textSize="11px"
                textFamily="mono"
                gap="xs"
                align="center"
                justify="end"
              >
                <Text variant="inherit" color="muted">
                  {rivalRankInfo.myRankBefore}
                  {t("logs.rank.rankUnit")}
                </Text>
                <ChevronRight className="w-2.5 h-2.5 text-[11px] text-bpim-subtle" />
                <Text
                  as="span"
                  variant="inherit"
                  weight="bold"
                  color="yellow-400"
                >
                  {rivalRankInfo.myRankAfter}
                  {t("logs.rank.rankUnit")}
                </Text>
              </Inline>
              <Text variant="field-hint" align="center" family="mono">
                {tFormat("logs.rank.totalRivalsOf", {
                  count: rivalRankInfo.totalRivals + 1,
                })}
              </Text>
            </>
          )}
        </Grid>
      </Inline>

      {hasOvertaken && (
        <Stack
          paddingLeft="lg"
          borderColor="yellow-soft"
          background="yellow-soft"
          borderStartWidth={2}
          radiusEnd="sm"
          gap="md"
          paddingY="md"
        >
          <Stack gap="xs">
            {overtaken
              .sort(
                (a, b) =>
                  a.myNewScore - a.rivalScore - (b.myNewScore - b.rivalScore),
              )
              .map((rival: OvertakenRivalInfo) => (
                <Inline
                  key={rival.rivalUserId}
                  paddingRight="md"
                  gap="none"
                  align="center"
                  justify="between"
                >
                  <Inline gap="md" align="center">
                    <Avatar className="h-5 w-5 border border-bpim-border">
                      <AvatarImage src={rival.rivalProfileImage ?? undefined} />
                      <AvatarFallback className="text-[8px]">
                        {rival.rivalName.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <Text variant="strong-small">{rival.rivalName}</Text>
                  </Inline>

                  <Inline textFamily="mono" gap="lg" align="center">
                    <Text variant="supporting">{rival.rivalScore}</Text>
                    <div className="text-xs font-bold text-yellow-400 min-w-10 text-right">
                      <Text
                        opacity={80}
                        variant="inherit"
                        size="10px"
                        marginEnd="micro"
                      >
                        +
                      </Text>
                      {current.exScore - rival.rivalScore}
                    </div>
                  </Inline>
                </Inline>
              ))}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
};

export default OvertakeRankItem;
