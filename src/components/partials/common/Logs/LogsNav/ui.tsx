import { useRouter } from "next/router";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

interface BatchRef {
  batchId: string;
  createdAt: string | null;
}

interface LogNavigatorProps {
  type: "batch" | "daily" | "weekly" | "monthly";
  pagination: {
    prev: BatchRef | null;
    next: BatchRef | null;
    current: BatchRef;
    prevDate?: string | null;
    nextDate?: string | null;
  };
}

const UNIT_LABEL = {
  batch: "logs.nav.unit.batch",
  daily: "logs.nav.unit.daily",
  weekly: "logs.nav.unit.weekly",
  monthly: "logs.nav.unit.monthly",
} as const;

/** 見ている期間と、前後の更新への移動。左右のボタンに移動先の日付を出す */
const LogNavigator = ({ type, pagination }: LogNavigatorProps) => {
  const router = useRouter();
  const { t } = useTranslation();

  const label = (createdAt: string, format: { day: string; time: string }) => {
    const d = dayjs(createdAt).tz();
    if (type === "daily") return d.format(format.day);
    if (type === "weekly")
      return `${d.startOf("isoWeek").format(format.day)}〜${d.endOf("isoWeek").format(format.day)}`;
    if (type === "monthly") return d.format(t("logs.nav.fmt.yearMonth"));
    return d.format(format.time);
  };

  const navigateTo = (target: string) => {
    const query = { ...router.query };
    if (type === "batch") query.batchId = target;
    else query.date = target;
    router.push({ pathname: router.pathname, query }, undefined, {
      shallow: true,
    });
  };

  const step = (to: "prev" | "next") => {
    const ref = pagination[to];
    const name = t(to === "prev" ? "logs.nav.prev" : "logs.nav.next");
    const short = ref?.createdAt
      ? label(ref.createdAt, { day: "M/D", time: "M/D HH:mm" })
      : null;
    return (
      <Box asChild justifySelf={to === "prev" ? "start" : "end"} numeric>
        <Button
          variant="ghost"
          size="sm"
          disabled={!ref?.createdAt}
          aria-label={short ? `${name} ${short}` : name}
          onClick={() =>
            ref?.createdAt &&
            navigateTo(
              type === "batch"
                ? ref.batchId
                : dayjs(ref.createdAt).format("YYYY-MM-DD"),
            )
          }
        >
          {to === "prev" && <Box as={ChevronLeft} h={4} w={4} shrink={0} />}
          {short}
          {to === "next" && <Box as={ChevronRight} h={4} w={4} shrink={0} />}
        </Button>
      </Box>
    );
  };

  return (
    <Grid as="nav" template="1fr auto 1fr" align="center" gap={2}>
      {step("prev")}
      <Flex direction="col" align="center" textAlign="center">
        <Text textStyle="caption" tone="muted">
          {t(UNIT_LABEL[type])}
        </Text>
        <Text textStyle="title" numeric tone="default" whitespace="nowrap">
          {pagination.current.createdAt
            ? label(pagination.current.createdAt, {
                day: t("logs.nav.fmt.monthDay"),
                time: t("logs.nav.fmt.monthDayTime"),
              })
            : "-"}
        </Text>
      </Flex>
      {step("next")}
    </Grid>
  );
};

export default LogNavigator;
