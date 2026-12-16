import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Button } from "@/components/ui/button";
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
          <table>
            <thead>
              <Box asChild borderB borderColor="bpim-border">
                <tr>
                  <Box
                    asChild
                    padB="sm"
                    textAlign="left"
                    textStyle="strong"
                    tone="muted"
                  >
                    <th>#</th>
                  </Box>
                  <Box
                    asChild
                    padB="sm"
                    textAlign="left"
                    textStyle="strong"
                    tone="muted"
                  >
                    <th>{t("siteInfo.songPop.song")}</th>
                  </Box>
                  <Box
                    asChild
                    padB="sm"
                    textAlign="left"
                    textStyle="strong"
                    tone="muted"
                  >
                    <th>{t("siteInfo.songPop.difficulty")}</th>
                  </Box>
                  <Box
                    asChild
                    padB="sm"
                    textAlign="right"
                    textStyle="strong"
                    tone="muted"
                  >
                    <th>{t("siteInfo.songPop.players")}</th>
                  </Box>
                </tr>
              </Box>
            </thead>
            <tbody>
              {songs.map((s, i) => (
                <Box
                  asChild
                  key={s.songId}
                  borderB
                  borderColor="bpim-border/40"
                >
                  <tr>
                    <Box asChild padY="sm" tone="muted">
                      <td>{i + 1}</td>
                    </Box>
                    <Box
                      asChild
                      padY="sm"
                      textStyle="strong"
                      tone="default"
                      maxW={40}
                      truncate
                    >
                      <td>{s.title}</td>
                    </Box>
                    <Box asChild padY="sm" tone="muted">
                      <td>{s.difficulty}</td>
                    </Box>
                    <Box
                      asChild
                      padY="sm"
                      textAlign="right"
                      textStyle="strong"
                      numeric
                      tone="primary"
                    >
                      <td>{s.playerCount.toLocaleString()}</td>
                    </Box>
                  </tr>
                </Box>
              ))}
            </tbody>
          </table>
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
