import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { AAA_TABLE_MOCK } from "../mocks";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

/** 実際のAAATableカード(src/components/partials/common/Metrics/AAATable/table.tsx)の色分けを踏襲 */
const getGapColor = (my: number, target: number, maxScore: number) => {
  if (my === 0) return { bg: "bg-bpim-surface-2", text: "text-bpim-text" };
  const gapPct = ((my - target) / maxScore) * 100;
  if (gapPct < -5) return { bg: "bg-[#FF8C8C]", text: "text-slate-950" };
  if (gapPct < 0) return { bg: "bg-[#FFE999]", text: "text-slate-950" };
  if (gapPct <= 5) return { bg: "bg-[#EAEFF9]", text: "text-slate-950" };
  return { bg: "bg-[#6C9BD2]", text: "text-bpim-text" };
};

export const MockAaaTable = () => {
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
        {t("login.showcase.aaa.chartTitle")}
      </Text>
      <Grid gap="md" columns={2} smColumns={3}>
        {AAA_TABLE_MOCK.map((item) => {
          const { bg, text } = getGapColor(item.my, item.target, item.maxScore);
          return (
            <div
              key={item.title}
              className={cn(
                "flex flex-col gap-2 rounded-md border border-bpim-border p-2.5",
                bg,
                text,
              )}
            >
              <Text
                variant="inherit"
                as="h5"
                size="10px"
                weight="black"
                leading="none"
                tracking="tight"
                truncate
              >
                {item.title}{" "}
                <Text opacity={60} variant="inherit" family="mono">
                  [{item.difficulty}]
                </Text>
              </Text>
              <Inline gap="none" align="end" justify="between">
                <Stack gap="none">
                  <Text
                    opacity={60}
                    variant="inherit"
                    size="7px"
                    weight="black"
                    leading="none"
                    tracking="tighter"
                    transform="uppercase"
                  >
                    Target
                  </Text>
                  <Text
                    variant="inherit"
                    size="xs"
                    weight="black"
                    leading="none"
                    family="mono"
                  >
                    {item.target}
                  </Text>
                </Stack>
                <Stack gap="none" align="end">
                  <Text
                    opacity={60}
                    variant="inherit"
                    size="7px"
                    weight="black"
                    leading="none"
                    tracking="tighter"
                    transform="uppercase"
                  >
                    My EX
                  </Text>
                  <Text
                    variant="inherit"
                    size="xs"
                    weight="black"
                    leading="none"
                    family="mono"
                  >
                    {item.my > 0 ? item.my : "-"}
                  </Text>
                </Stack>
              </Inline>
            </div>
          );
        })}
      </Grid>
    </DashboardCard>
  );
};
