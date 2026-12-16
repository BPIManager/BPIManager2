import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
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
    <DashCard gap={3}>
      <Box asChild>
        <CardHeader title={t("siteInfo.versionStats.title")} />
      </Box>
      <Box overflowX="auto">
        <Box asChild w="full" minW="xl" textStyle="body">
          <table>
            <thead>
              <Box asChild borderB borderColor="bpim-border" tone="muted">
                <tr>
                  <Box
                    asChild
                    px={2}
                    py={1.5}
                    textAlign="left"
                    textStyle="strong"
                  >
                    <th>{t("siteInfo.versionStats.version")}</th>
                  </Box>
                  <Box
                    asChild
                    px={2}
                    py={1.5}
                    textAlign="right"
                    textStyle="strong"
                  >
                    <th>{t("siteInfo.versionStats.users")}</th>
                  </Box>
                  {COLUMNS.map((c) => (
                    <Box
                      asChild
                      key={c}
                      px={2}
                      py={1.5}
                      textAlign="right"
                      textStyle="strong"
                    >
                      <th>{t(`siteInfo.versionStats.${c}`)}</th>
                    </Box>
                  ))}
                </tr>
              </Box>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Box
                  asChild
                  key={r.version}
                  borderB
                  borderColor="bpim-border-dim"
                  _last={{ borderB: 0 }}
                >
                  <tr>
                    <Box
                      asChild
                      px={2}
                      py={1.5}
                      textAlign="left"
                      tone="default"
                    >
                      <td>{VERSION_LABELS.get(r.version) ?? r.version}</td>
                    </Box>
                    <Box
                      asChild
                      px={2}
                      py={1.5}
                      textAlign="right"
                      numeric
                      tone="default"
                    >
                      <td>{r.userCount.toLocaleString()}</td>
                    </Box>
                    {COLUMNS.map((c) => (
                      <Box
                        asChild
                        key={c}
                        px={2}
                        py={1.5}
                        textAlign="right"
                        numeric
                        textStyle={
                          c === "mean" || c === "median" ? "strong" : undefined
                        }
                        tone={
                          c === "mean" || c === "median" ? "default" : "muted"
                        }
                      >
                        <td>{r[c].toFixed(2)}</td>
                      </Box>
                    ))}
                  </tr>
                </Box>
              ))}
            </tbody>
          </table>
        </Box>
      </Box>
    </DashCard>
  );
}

export default TotalBpiVersionStatsTable;
