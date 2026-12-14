import Link from "next/link";
import type { UpdateLog } from "@/types/logs/batches";
import dayjs from "@/lib/dayjs";
import { useRouter } from "next/router";
import { useMemo } from "react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import StatValue from "@/components/ui/complex/value/stat-value";
import { Separator } from "@/components/ui/separator";
import { Calendar } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

const LogsCard = ({ log }: { log: UpdateLog }) => {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const userId = router.query.userId as string;
  const groupedBy = (router.query.groupedBy as string) || "lastPlayed";

  const linkHref = useMemo(() => {
    const basePath = `/users/${userId}/logs/${log.version}`;
    const targetPath =
      groupedBy === "lastPlayed"
        ? `${basePath}/summary/${log.batchId}`
        : `${basePath}/${log.batchId}`;

    return {
      pathname: targetPath,
      query: { groupedBy },
    };
  }, [userId, log.version, log.batchId, groupedBy]);

  return (
    <Link href={linkHref} className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-bpim-primary">
      <DashboardCard className="flex flex-col gap-3 transition-colors group-hover:bg-bpim-overlay/30">
        <Inline gap="xl" wrap align="start" justify="between">
          <Stack gap="md">
            <Inline foreground="muted" gap="xs" align="center">
              <Calendar aria-hidden className="size-3.5" />
              <Text as="time" dateTime={log.createdAt} variant="supporting">
                {dayjs(log.createdAt).tz().format("YYYY/MM/DD HH:mm")}
              </Text>
            </Inline>
            <StatValue label={t("logs.totalBpiLabel")} value={log.totalBpi.toFixed(2)} change={{ value: log.diff, unit: "bpi" }} />
          </Stack>
          <StatValue label={t("logs.totalUpdates")} value={log.songCount.toLocaleString(locale)} unit={t("filter.songUnit").trim()} />
        </Inline>
        <Separator />
        <Stack gap="sm">
          <Text
            as="span"
            variant="strong-small"
            color="subtle"
          >
            {t("logs.topUpdates")}
          </Text>
          <Grid gap="md" columns={1} mdColumns={2}>
            {log.topScores.map((score, i) => (
              <Inline
                key={i}
                background="card-soft"
                borderColor="white-faint"
                gap="lg"
                align="center"
                justify="between"
                padding="md"
                radius="sm"
                border="default"
              >
                <Text grow variant="strong-small" leading="tight" truncate>
                  {score.title}
                </Text>
                <div className="w-11.25 shrink-0 text-right font-mono leading-none">
                  <Text
                    as="div"
                    variant="inherit"
                    size="8px"
                    weight="bold"
                    color="text-dim"
                    transform="uppercase"
                  >
                    BPI
                  </Text>
                  <Text
                    as="div"
                    variant="inherit"
                    size="xs"
                    weight="bold"
                    color="primary"
                  >
                    {score.bpi.toFixed(1)}
                  </Text>
                </div>
              </Inline>
            ))}
          </Grid>
        </Stack>
      </DashboardCard>
    </Link>
  );
};

export default LogsCard;
