import Link from "next/link";
import type { UpdateLog } from "@/types/logs/batches";
import dayjs from "@/lib/dayjs";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calendar, ListMusic } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

const LogsCard = ({ log }: { log: UpdateLog }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const userId = router.query.userId as string;
  const groupedBy = (router.query.groupedBy as string) || "lastPlayed";
  const isPositive = log.diff >= 0;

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
    <Link href={linkHref} className="block mb-4 group">
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-bpim-border bg-bpim-bg p-4 transition-all duration-200",
          "hover:-translate-y-0.5 hover:border-bpim-primary hover:bg-bpim-bg hover:shadow-lg hover:shadow-bpim-primary/10",
          "cursor-pointer",
        )}
      >
        <Inline gap="none" align="start" justify="between" marginBottom="lg">
          <Stack gap="none">
            <Inline
              foreground="muted"
              gap="xs"
              align="center"
              marginBottom="xs"
            >
              <Calendar className="w-3 h-3" />
              <Text mdSize="xs" variant="inherit" size="10px" weight="bold">
                {dayjs(log.createdAt).tz().format("YYYY/MM/DD HH:mm")}
              </Text>
            </Inline>
            <Inline gap="md" align="center">
              <Text
                mdSize="xl"
                variant="inherit"
                size="lg"
                weight="bold"
                color="text"
                family="mono"
              >
                {t("logs.totalBpiLabel")} {log.totalBpi.toFixed(2)}
              </Text>
              <Badge
                className={cn(
                  "px-2 py-0 font-bold border-none",
                  isPositive
                    ? "bg-bpim-primary/10 text-bpim-primary"
                    : "bg-bpim-danger/10 text-bpim-danger",
                )}
              >
                {isPositive ? "+" : ""}
                {log.diff.toFixed(2)}
              </Badge>
            </Inline>
          </Stack>

          <Inline
            gap="md"
            align="center"
            paddingX="lg"
            paddingY="xs"
            radius="md"
            surface="background"
            border="default"
          >
            <ListMusic className="w-3.5 h-3.5 text-bpim-muted" />
            <Text variant="strong" leading="none">
              {log.songCount}
            </Text>
            <Text
              variant="inherit"
              size="10px"
              weight="bold"
              color="subtle"
              tracking="tighter"
            >
              SONGS
            </Text>
          </Inline>
        </Inline>

        <Separator className="bg-bpim-surface-2/60 mb-3" />

        <Stack gap="sm">
          <Text
            as="span"
            variant="inherit"
            size="10px"
            weight="bold"
            tracking="display-tight"
            color="subtle"
            transform="uppercase"
          >
            Top Updates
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
      </div>
    </Link>
  );
};

export default LogsCard;
