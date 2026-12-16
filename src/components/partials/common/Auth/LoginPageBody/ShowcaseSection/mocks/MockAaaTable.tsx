import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { AAA_TABLE_MOCK } from "../mocks";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <DashCard>
      <Box asChild mb={4}>
        <CardHeader title={t("login.showcase.aaa.chartTitle")} />
      </Box>
      <Grid cols={{ base: 2, sm: 3 }} gap={2}>
        {AAA_TABLE_MOCK.map((item) => {
          const { bg, text } = getGapColor(item.my, item.target, item.maxScore);
          return (
            <Flex
              key={item.title}
              direction="col"
              gap={2}
              rounded="md"
              border
              borderColor="bpim-border"
              p={2.5}
              className={cn(bg, text)}
            >
              <Text
                as="h5"
                truncate
                fontSize="2xs"
                fontWeight="black"
                leading="none"
              >
                {item.title}{" "}
                <Text fontFamily="mono" opacity={60}>
                  [{item.difficulty}]
                </Text>
              </Text>
              <Flex align="end" justify="between">
                <Flex direction="col" gap={0}>
                  <Text
                    fontSize="2xs"
                    fontWeight="black"
                    leading="none"
                    opacity={60}
                  >
                    Target
                  </Text>
                  <Text
                    fontFamily="mono"
                    fontSize="xs"
                    fontWeight="black"
                    leading="none"
                  >
                    {item.target}
                  </Text>
                </Flex>
                <Flex direction="col" align="end" gap={0}>
                  <Text
                    fontSize="2xs"
                    fontWeight="black"
                    leading="none"
                    opacity={60}
                  >
                    My EX
                  </Text>
                  <Text
                    fontFamily="mono"
                    fontSize="xs"
                    fontWeight="black"
                    leading="none"
                  >
                    {item.my > 0 ? item.my : "-"}
                  </Text>
                </Flex>
              </Flex>
            </Flex>
          );
        })}
      </Grid>
    </DashCard>
  );
};
