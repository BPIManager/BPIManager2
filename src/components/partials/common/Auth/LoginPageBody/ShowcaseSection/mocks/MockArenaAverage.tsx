import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { getRankInfo } from "@/components/partials/common/Charts/ArenaAverage/ui";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ARENA_MOCK_DATA } from "../mocks";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const RANK_COLUMNS = ["A1", "A3", "A5"] as const;

export const MockArenaAverage = () => {
  const { t } = useTranslation();

  return (
    <DashCard gap={4}>
      <Box asChild>
        <CardHeader title={t("login.showcase.arena.chartTitle")} />
      </Box>
      <Surface variant="outline" overflow="hidden">
        <Box asChild borderCollapse="collapse">
          <Table>
            <TableHeader>
              <Box
                asChild
                borderColor="bpim-border"
                _hover={{ bg: "transparent" }}
              >
                <TableRow>
                  <Box
                    asChild
                    bg="bpim-bg"
                    px={2}
                    py={2}
                    textStyle="label"
                    tone="muted"
                  >
                    <TableHead>{t("arenaAverage.songTitle")}</TableHead>
                  </Box>
                  {RANK_COLUMNS.map((rank) => (
                    <Box
                      asChild
                      key={rank}
                      px={1}
                      py={2}
                      textAlign="center"
                      textStyle="label"
                      tone="muted"
                    >
                      <TableHead>{rank}</TableHead>
                    </Box>
                  ))}
                  <Box
                    asChild
                    borderL
                    borderColor="bpim-primary/30"
                    bg="bpim-primary/8"
                    px={2}
                    py={2}
                    textAlign="center"
                    textStyle="label"
                    tone="primary"
                  >
                    <TableHead>{t("login.showcase.arena.myScore")}</TableHead>
                  </Box>
                </TableRow>
              </Box>
            </TableHeader>
            <TableBody>
              {ARENA_MOCK_DATA.map((row) => {
                const myRate = (row.you / row.maxScore) * 100;
                const myRankInfo = getRankInfo(myRate);
                return (
                  <Box
                    asChild
                    key={row.title}
                    borderColor="bpim-border"
                    _hover={{ bg: "bpim-overlay/50" }}
                  >
                    <TableRow>
                      <Box asChild p={2}>
                        <TableCell>
                          <Flex direction="col" gap={0.5}>
                            <Text
                              truncate
                              textStyle="bodyStrong"
                              tone="default"
                            >
                              {row.title}
                            </Text>
                            <Text textStyle="label" tone="muted">
                              {row.difficulty}
                            </Text>
                          </Flex>
                        </TableCell>
                      </Box>
                      {RANK_COLUMNS.map((rank) => {
                        const avgScore = row.ranks[rank];
                        const rate = (avgScore / row.maxScore) * 100;
                        const rankInfo = getRankInfo(rate);
                        return (
                          <Box
                            asChild
                            key={rank}
                            px={1}
                            py={1.5}
                            textAlign="center"
                          >
                            <TableCell
                              className={cn(rankInfo.bg, rankInfo.text)}
                            >
                              <Flex direction="col" align="center" gap={0}>
                                <Text textStyle="bodyStrong" numeric>
                                  {avgScore}
                                </Text>
                                <Text textStyle="label" numeric opacity={70}>
                                  {rate.toFixed(1)}%
                                </Text>
                              </Flex>
                            </TableCell>
                          </Box>
                        );
                      })}
                      <Box
                        asChild
                        borderL
                        borderColor="bpim-primary/30"
                        px={1}
                        py={1.5}
                        textAlign="center"
                      >
                        <TableCell
                          className={cn(myRankInfo.bg, myRankInfo.text)}
                        >
                          <Flex direction="col" align="center" gap={0}>
                            <Text textStyle="bodyStrong" numeric>
                              {row.you}
                            </Text>
                            <Text textStyle="label" numeric opacity={70}>
                              {myRate.toFixed(1)}%
                            </Text>
                          </Flex>
                        </TableCell>
                      </Box>
                    </TableRow>
                  </Box>
                );
              })}
            </TableBody>
          </Table>
        </Box>
      </Surface>
    </DashCard>
  );
};
