import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import type { TotalBpiVersionStats } from "@/types/siteStats";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";

const VERSION_LABELS = new Map<string, string>(
  versionsNonDisabledCollection.map((v) => [v.value, v.label]),
);

const COLUMNS = ["mean", "median", "max", "min", "p25", "p75", "p90"] as const;

function TotalBpiVersionStatsTable({
  data,
}: {
  data: TotalBpiVersionStats[] | undefined;
}) {
  const { t } = useTranslation();
  // cronが未再生成のstats.jsonにはこのキー自体が無いことがあるため、型上は必須でも
  // 実行時は無いものとして扱う
  const rows = data ?? [];

  return (
    <DashCard hue="bpi" gap={3}>
      <CardHeader title={t("siteInfo.versionStats.title")} />
      <Box overflowX="auto">
        <Box asChild w="full" minW="xl" textStyle="body">
          <Table>
            <TableHeader>
              <Box asChild tone="muted">
                <TableRow>
                  <Box asChild textAlign="left" textStyle="strong">
                    <TableHead>{t("siteInfo.versionStats.version")}</TableHead>
                  </Box>
                  <Box asChild textAlign="right" textStyle="strong">
                    <TableHead>{t("siteInfo.versionStats.users")}</TableHead>
                  </Box>
                  {COLUMNS.map((c) => (
                    <Box asChild key={c} textAlign="right" textStyle="strong">
                      <TableHead>{t(`siteInfo.versionStats.${c}`)}</TableHead>
                    </Box>
                  ))}
                </TableRow>
              </Box>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.version}>
                  <Box asChild textAlign="left" tone="default">
                    <TableCell>
                      {VERSION_LABELS.get(r.version) ?? r.version}
                    </TableCell>
                  </Box>
                  <Box asChild textAlign="right" numeric tone="default">
                    <TableCell>{r.userCount.toLocaleString()}</TableCell>
                  </Box>
                  {COLUMNS.map((c) => (
                    <Box
                      asChild
                      key={c}
                      textAlign="right"
                      numeric
                      textStyle={
                        c === "mean" || c === "median" ? "strong" : undefined
                      }
                      tone={
                        c === "mean" || c === "median" ? "default" : "muted"
                      }
                    >
                      <TableCell>{r[c].toFixed(2)}</TableCell>
                    </Box>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Box>
    </DashCard>
  );
}

export default TotalBpiVersionStatsTable;
