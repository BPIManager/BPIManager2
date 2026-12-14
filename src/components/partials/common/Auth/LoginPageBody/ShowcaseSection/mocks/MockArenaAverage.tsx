import DashboardCard from "@/components/ui/complex/card/dashboard-card";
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
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const RANK_COLUMNS = ["A1", "A3", "A5"] as const;

export const MockArenaAverage = () => {
  const { t } = useTranslation();

  return (
    <DashboardCard>
      <Text
        variant="inherit"
        as="h3"
        size="xs"
        weight="bold"
        color="muted"
        transform="uppercase"
        marginBottom="xl"
      >
        {t("login.showcase.arena.chartTitle")}
      </Text>
      <div className="overflow-hidden rounded-lg border border-bpim-border">
        <Table className="border-collapse">
          <TableHeader>
            <TableRow className="border-bpim-border hover:bg-transparent">
              <TableHead className="bg-bpim-bg px-2 py-2 text-[9px] font-black uppercase tracking-widest text-bpim-muted">
                {t("arenaAverage.songTitle")}
              </TableHead>
              {RANK_COLUMNS.map((rank) => (
                <TableHead
                  key={rank}
                  className="px-1 py-2 text-center text-[9px] font-black uppercase tracking-widest text-bpim-muted"
                >
                  {rank}
                </TableHead>
              ))}
              <TableHead className="border-l border-bpim-primary/30 bg-bpim-primary/8 px-2 py-2 text-center text-[9px] font-black uppercase tracking-widest text-bpim-primary">
                {t("login.showcase.arena.myScore")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ARENA_MOCK_DATA.map((row) => {
              const myRate = (row.you / row.maxScore) * 100;
              const myRankInfo = getRankInfo(myRate);
              return (
                <TableRow
                  key={row.title}
                  className="border-bpim-border hover:bg-bpim-overlay/50"
                >
                  <TableCell className="p-2">
                    <Stack gap="micro">
                      <Text
                        variant="inherit"
                        size="11px"
                        weight="bold"
                        color="text"
                        truncate
                      >
                        {row.title}
                      </Text>
                      <Text
                        variant="inherit"
                        size="9px"
                        weight="bold"
                        color="muted"
                        tracking="tighter"
                        transform="uppercase"
                      >
                        {row.difficulty}
                      </Text>
                    </Stack>
                  </TableCell>
                  {RANK_COLUMNS.map((rank) => {
                    const avgScore = row.ranks[rank];
                    const rate = (avgScore / row.maxScore) * 100;
                    const rankInfo = getRankInfo(rate);
                    return (
                      <TableCell
                        key={rank}
                        className={cn(
                          "px-1 py-1.5 text-center",
                          rankInfo.bg,
                          rankInfo.text,
                        )}
                      >
                        <Stack gap="none" align="center">
                          <Text
                            variant="inherit"
                            size="11px"
                            weight="black"
                            leading="tight"
                            family="mono"
                          >
                            {avgScore}
                          </Text>
                          <Text
                            opacity={70}
                            variant="inherit"
                            size="8px"
                            weight="bold"
                            family="mono"
                          >
                            {rate.toFixed(1)}%
                          </Text>
                        </Stack>
                      </TableCell>
                    );
                  })}
                  <TableCell
                    className={cn(
                      "border-l border-bpim-primary/30 px-1 py-1.5 text-center",
                      myRankInfo.bg,
                      myRankInfo.text,
                    )}
                  >
                    <Stack gap="none" align="center">
                      <Text
                        variant="inherit"
                        size="11px"
                        weight="black"
                        leading="tight"
                        family="mono"
                      >
                        {row.you}
                      </Text>
                      <Text
                        opacity={70}
                        variant="inherit"
                        size="8px"
                        weight="bold"
                        family="mono"
                      >
                        {myRate.toFixed(1)}%
                      </Text>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </DashboardCard>
  );
};
