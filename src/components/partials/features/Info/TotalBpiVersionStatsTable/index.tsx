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
    <DashCard>
      <Box asChild mb={3}>
        <CardHeader title={t("siteInfo.versionStats.title")} />
      </Box>
      <Box overflowX="auto">
        <Box asChild w="full" minW="xl" fontSize="xs">
          <table>
            <thead>
              <Box asChild borderB borderColor="bpim-border" color="bpim-muted">
                <tr>
                  <Box
                    asChild
                    px={2}
                    py={1.5}
                    textAlign="left"
                    fontWeight="bold"
                  >
                    <th>{t("siteInfo.versionStats.version")}</th>
                  </Box>
                  <Box
                    asChild
                    px={2}
                    py={1.5}
                    textAlign="right"
                    fontWeight="bold"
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
                      fontWeight="bold"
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
                      color="bpim-text"
                    >
                      <td>{VERSION_LABELS.get(r.version) ?? r.version}</td>
                    </Box>
                    <Box
                      asChild
                      px={2}
                      py={1.5}
                      textAlign="right"
                      fontFamily="mono"
                      color="bpim-text"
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
                        fontFamily="mono"
                        fontWeight={
                          c === "mean" || c === "median" ? "bold" : undefined
                        }
                        color={
                          c === "mean" || c === "median"
                            ? "bpim-text"
                            : "bpim-muted"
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
