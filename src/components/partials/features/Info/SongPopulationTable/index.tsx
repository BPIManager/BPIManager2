import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { useSongPopulation } from "@/hooks/siteStats/useSongPopulation";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";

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
    <DashCard gap={3}>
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
      <Box overflowX="auto">
        <Box asChild w="full" textStyle="body">
          <Table>
            <TableHeader>
              <TableRow>
                <Box asChild textAlign="left" textStyle="strong" tone="muted">
                  <TableHead>#</TableHead>
                </Box>
                <Box asChild textAlign="left" textStyle="strong" tone="muted">
                  <TableHead>{t("siteInfo.songPop.song")}</TableHead>
                </Box>
                <Box asChild textAlign="left" textStyle="strong" tone="muted">
                  <TableHead>{t("siteInfo.songPop.difficulty")}</TableHead>
                </Box>
                <Box asChild textAlign="right" textStyle="strong" tone="muted">
                  <TableHead>{t("siteInfo.songPop.players")}</TableHead>
                </Box>
              </TableRow>
            </TableHeader>
            <TableBody>
              {songs.map((s, i) => (
                <Box asChild key={s.songId}>
                  <TableRow>
                    <Box asChild tone="muted">
                      <TableCell>{i + 1}</TableCell>
                    </Box>
                    <Box
                      asChild
                      textStyle="strong"
                      tone="default"
                      maxW={40}
                      truncate
                    >
                      <TableCell>{s.title}</TableCell>
                    </Box>
                    <Box asChild tone="muted">
                      <TableCell>{s.difficulty}</TableCell>
                    </Box>
                    <Box
                      asChild
                      textAlign="right"
                      textStyle="strong"
                      numeric
                      tone="primary"
                    >
                      <TableCell>{s.playerCount.toLocaleString()}</TableCell>
                    </Box>
                  </TableRow>
                </Box>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>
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
