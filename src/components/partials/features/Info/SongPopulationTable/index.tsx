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
    <DashCard>
      <Box asChild mb={3}>
        <CardHeader
          title={title}
          actions={
            <>
              <Text fontSize="2xs" color="bpim-muted">
                {tFormat("siteInfo.songPop.total", {
                  total: total.toLocaleString(),
                })}
              </Text>
            </>
          }
        />
      </Box>
      <Box overflowX="auto">
        <Box asChild w="full" fontSize="xs">
          <table>
            <thead>
              <Box asChild borderB borderColor="bpim-border">
                <tr>
                  <Box
                    asChild
                    pb={2}
                    textAlign="left"
                    fontWeight="bold"
                    color="bpim-muted"
                  >
                    <th>#</th>
                  </Box>
                  <Box
                    asChild
                    pb={2}
                    textAlign="left"
                    fontWeight="bold"
                    color="bpim-muted"
                  >
                    <th>{t("siteInfo.songPop.song")}</th>
                  </Box>
                  <Box
                    asChild
                    pb={2}
                    textAlign="left"
                    fontWeight="bold"
                    color="bpim-muted"
                  >
                    <th>{t("siteInfo.songPop.difficulty")}</th>
                  </Box>
                  <Box
                    asChild
                    pb={2}
                    textAlign="right"
                    fontWeight="bold"
                    color="bpim-muted"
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
                    <Box asChild py={1.5} color="bpim-muted">
                      <td>{i + 1}</td>
                    </Box>
                    <Box
                      asChild
                      py={1.5}
                      fontWeight="bold"
                      color="bpim-text"
                      maxW={40}
                      truncate
                    >
                      <td>{s.title}</td>
                    </Box>
                    <Box asChild py={1.5} color="bpim-muted">
                      <td>{s.difficulty}</td>
                    </Box>
                    <Box
                      asChild
                      py={1.5}
                      textAlign="right"
                      fontFamily="mono"
                      fontWeight="bold"
                      color="bpim-primary"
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
        <Box asChild mt={3} w="full" fontSize="xs" color="bpim-muted">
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
