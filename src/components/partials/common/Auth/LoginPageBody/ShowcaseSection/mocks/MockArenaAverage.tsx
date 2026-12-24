import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getRankInfo,
  RANK_TINT,
} from "@/components/partials/common/Charts/ArenaAverage/ui";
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
      <CardHeader title={t("login.showcase.arena.chartTitle")} />
      <Surface variant="outline" overflow="hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("arenaAverage.songTitle")}</TableHead>
              {RANK_COLUMNS.map((rank) => (
                <Box asChild key={rank} textAlign="center">
                  <TableHead>{rank}</TableHead>
                </Box>
              ))}
              <TableHead mine>{t("login.showcase.arena.myScore")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ARENA_MOCK_DATA.map((row) => {
              const myRate = (row.you / row.maxScore) * 100;
              const myRankInfo = getRankInfo(myRate);
              return (
                <TableRow key={row.title}>
                  <TableCell>
                    <Flex direction="col" gap={0.5}>
                      <Text truncate textStyle="bodyStrong" tone="default">
                        {row.title}
                      </Text>
                      <Text textStyle="label" tone="muted">
                        {row.difficulty}
                      </Text>
                    </Flex>
                  </TableCell>
                  {RANK_COLUMNS.map((rank) => {
                    const avgScore = row.ranks[rank];
                    const rate = (avgScore / row.maxScore) * 100;
                    const rankInfo = getRankInfo(rate);
                    return (
                      <Box asChild key={rank} textAlign="center">
                        <TableCell
                          style={{ backgroundColor: RANK_TINT[rankInfo.label] }}
                        >
                          <Flex direction="col" align="center" gap={0}>
                            <Text textStyle="bodyStrong" numeric>
                              {avgScore}
                            </Text>
                            <Text textStyle="label" numeric dim="medium">
                              {rate.toFixed(1)}%
                            </Text>
                          </Flex>
                        </TableCell>
                      </Box>
                    );
                  })}
                  <TableCell
                    mine
                    style={{ backgroundColor: RANK_TINT[myRankInfo.label] }}
                  >
                    <Flex direction="col" align="center" gap={0}>
                      <Text textStyle="bodyStrong" numeric>
                        {row.you}
                      </Text>
                      <Text textStyle="label" numeric dim="medium">
                        {myRate.toFixed(1)}%
                      </Text>
                    </Flex>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Surface>
    </DashCard>
  );
};
