import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import type { TotalBpiHistogramBucket } from "@/types/siteStats";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

function TotalBpiHistogramChart({
  data,
}: {
  data: Record<string, TotalBpiHistogramBucket[]> | undefined;
}) {
  const c = useChartColors();
  const { t, tFormat } = useTranslation();
  // cronが未再生成のstats.jsonにはこのキー自体が無いことがあるため、型上は必須でも
  // 実行時は無いものとして扱う
  const histogramByVersion = data ?? {};
  const availableVersions = versionsNonDisabledCollection.filter((v) =>
    histogramByVersion[v.value]?.some((b) => b.count > 0),
  );
  const [version, setVersion] = useState<string>(
    histogramByVersion[latestVersion]
      ? latestVersion
      : (availableVersions[0]?.value ?? latestVersion),
  );

  const buckets = histogramByVersion[version] ?? [];
  const total = buckets.reduce((s, b) => s + b.count, 0);
  const chartData = buckets.map((b) => ({
    ...b,
    label: `${b.bucketStart}`,
  }));

  return (
    <Flex asChild direction="col">
      <DashCard>
        <Box asChild mb={3} shrink={0}>
          <CardHeader
            title={t("siteInfo.histogram.title")}
            actions={
              <>
                <Flex align="center" gap={2}>
                  <Text textStyle="caption" tone="muted">
                    {tFormat("siteInfo.histogram.total", {
                      total: total.toLocaleString(),
                    })}
                  </Text>
                  <Select value={version} onValueChange={setVersion}>
                    <Box
                      asChild
                      h={7}
                      w={28}
                      borderColor="bpim-border"
                      bg="bpim-surface-2/60"
                      textStyle="body"
                      _hover={{ bg: "bpim-overlay" }}
                      _focus={{ ring: 0 }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </Box>
                    <Box asChild borderColor="bpim-border" bg="bpim-bg">
                      <SelectContent>
                        {versionsNonDisabledCollection.map((v) => (
                          <Box asChild key={v.value} textStyle="body">
                            <SelectItem value={v.value}>{v.label}</SelectItem>
                          </Box>
                        ))}
                      </SelectContent>
                    </Box>
                  </Select>
                </Flex>
              </>
            }
          />
        </Box>
        <Box h={56}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={c.grid}
                vertical={false}
              />
              <XAxis
                dataKey="label"
                stroke={c.muted}
                fontSize={9}
                tickLine={false}
                axisLine={false}
                interval={1}
              />
              <YAxis
                stroke={c.muted}
                fontSize={9}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: c.surface,
                  border: `1px solid ${c.grid}`,
                  borderRadius: 6,
                  fontSize: 11,
                }}
                labelFormatter={(_, payload) => {
                  const b = payload?.[0]?.payload as
                    | TotalBpiHistogramBucket
                    | undefined;
                  return b ? `${b.bucketStart}〜${b.bucketEnd}` : "";
                }}
                formatter={(v) => [
                  Number(v).toLocaleString(),
                  t("siteInfo.histogram.users"),
                ]}
              />
              <Bar
                dataKey="count"
                name={t("siteInfo.histogram.users")}
                fill={c.primary}
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </DashCard>
    </Flex>
  );
}

export default TotalBpiHistogramChart;
