import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Button } from "@/components/ui/button";
import { useSongPopulation } from "@/hooks/siteStats/useSongPopulation";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";
import Flex from "@/components/ui/complex/layout/box/flex";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";

function SongPopulationTable({
  order,
  title,
}: {
  order: "top" | "bottom";
  title: string;
}) {
  const { songs, isLoading, loadMore, hasMore, total } =
    useSongPopulation(order);
  const { t, tFormat } = useTranslation();

  return (
    <DashCard hue="version" gap={3}>
      <CardHeader
        title={title}
        actions={
          <>
            <Text textStyle="caption" tone="muted">
              {tFormat("siteInfo.songPop.total", {
                total: total.toLocaleString(),
              })}
            </Text>
          </>
        }
      />
      <Flex as="ol" direction="col" gap={2}>
        {songs.map((s, i) => (
          <Flex as="li" key={s.songId} align="center" gap={2}>
            <Text
              w={6}
              shrink={0}
              textAlign="right"
              textStyle="body"
              numeric
              tone="muted"
            >
              {i + 1}
            </Text>
            <DifficultyChip difficulty={s.difficulty}>
              {s.difficulty.charAt(0)}
            </DifficultyChip>
            <Text
              minW={0}
              flex={1}
              truncate
              textStyle="bodyStrong"
              tone="default"
            >
              {s.title}
            </Text>
            <Text shrink={0} textStyle="strong" numeric tone="primary">
              {s.playerCount.toLocaleString()}
            </Text>
          </Flex>
        ))}
      </Flex>
      {hasMore && (
        <Box asChild w="full" textStyle="body" tone="muted">
          <Button
            variant="ghost"
            size="sm"
            onClick={loadMore}
            disabled={isLoading}
          >
            {isLoading ? t("common.loading") : t("siteInfo.songPop.showMore")}
          </Button>
        </Box>
      )}
    </DashCard>
  );
}

export default SongPopulationTable;
