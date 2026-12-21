import { useRouter } from "next/router";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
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

const LogNavigator = ({ type, pagination }: LogNavigatorProps) => {
  const router = useRouter();
  const { t } = useTranslation();
  const monthDay = t("logs.nav.fmt.monthDay");
  const yearMonth = t("logs.nav.fmt.yearMonth");

  const formatDateLabel = (dateString: string) => {
    if (type === "daily") return dayjs(dateString).tz().format(monthDay);
    if (type === "weekly") {
      const d = dayjs(dateString).tz();
      return `${d.startOf("isoWeek").format("M/D")}〜${d.endOf("isoWeek").format("M/D")}`;
    }
    if (type === "monthly") return dayjs(dateString).tz().format(yearMonth);
    return dayjs(dateString).tz().format("M/D HH:mm");
  };

  const formatCurrentLabel = (dateString: string | null) => {
    if (!dateString) return "-";
    if (type === "weekly") {
      const d = dayjs(dateString).tz();
      return `${d.startOf("isoWeek").format(monthDay)}〜${d.endOf("isoWeek").format(monthDay)}`;
    }
    if (type === "monthly") return dayjs(dateString).tz().format(yearMonth);
    if (type === "daily") return dayjs(dateString).tz().format(monthDay);
    return dayjs(dateString).tz().format(t("logs.nav.fmt.monthDayTime"));
  };

  const navigateTo = (target: string) => {
    const query = { ...router.query };
    if (type === "batch") {
      query.batchId = target;
    } else {
      query.date = target;
    }
    router.push({ pathname: router.pathname, query }, undefined, {
      shallow: true,
    });
  };

  const prevVal =
    type === "batch"
      ? pagination.prev?.createdAt && pagination.prev.batchId
      : pagination.prev?.createdAt &&
        dayjs(pagination.prev.createdAt).format("YYYY-MM-DD");
  const nextVal =
    type === "batch"
      ? pagination.next?.createdAt && pagination.next.batchId
      : pagination.next?.createdAt &&
        dayjs(pagination.next.createdAt).format("YYYY-MM-DD");

  const hasPrev = !!prevVal;
  const hasNext = !!nextVal;

  const prevLabel = pagination.prev?.createdAt
    ? formatDateLabel(pagination.prev.createdAt)
    : "-";
  const nextLabel = pagination.next?.createdAt
    ? formatDateLabel(pagination.next.createdAt)
    : "-";

  const prevUnitLabel =
    type === "batch"
      ? "PREVIOUS BATCH"
      : type === "weekly"
        ? "PREVIOUS WEEK"
        : type === "monthly"
          ? "PREVIOUS MONTH"
          : "PREVIOUS DAY";
  const nextUnitLabel =
    type === "batch"
      ? "NEXT BATCH"
      : type === "weekly"
        ? "NEXT WEEK"
        : type === "monthly"
          ? "NEXT MONTH"
          : "NEXT DAY";
  const currentUnitLabel =
    type === "batch"
      ? t("logs.nav.unit.batch")
      : type === "weekly"
        ? t("logs.nav.unit.weekly")
        : type === "monthly"
          ? t("logs.nav.unit.monthly")
          : t("logs.nav.unit.daily");

  return (
    <Surface
      display="flex"
      variant="sunken"
      padding="md"
      as="nav"
      w="full"
      align="center"
      justify="between"
      gap={0}
    >
      <Flex flex={1} justify="start">
        <Flex
          asChild
          group
          h="auto"
          align="center"
          tone="muted"
          dim={!hasPrev ? "strong" : undefined}
        >
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasPrev}
            aria-label={`${prevUnitLabel} ${prevLabel}`}
            onClick={() => prevVal && navigateTo(prevVal)}
          >
            <Box as={ChevronLeft} h={5} w={5} shrink={0} />
            <Box
              display={{ base: "hidden", md: "flex" }}
              direction="col"
              align="start"
              gap={0}
            >
              <Text textStyle="caption" tone="subtle">
                {prevUnitLabel}
              </Text>
              <Text textStyle="bodyStrong">{prevLabel}</Text>
            </Box>
          </Button>
        </Flex>
      </Flex>

      <Flex
        direction="col"
        align="center"
        gap={0}
        padX="lg"
        textAlign="center"
        shrink={0}
      >
        <Text textStyle="label" tone="muted">
          {currentUnitLabel}
        </Text>
        <Text textStyle="heading" numeric tone="default" whitespace="nowrap">
          {formatCurrentLabel(pagination.current.createdAt)}
        </Text>
      </Flex>

      <Flex flex={1} justify="end">
        <Flex
          asChild
          group
          h="auto"
          align="center"
          tone="muted"
          dim={!hasNext ? "strong" : undefined}
        >
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasNext}
            aria-label={`${nextUnitLabel} ${nextLabel}`}
            onClick={() => nextVal && navigateTo(nextVal)}
          >
            <Box
              display={{ base: "hidden", md: "flex" }}
              direction="col"
              align="end"
              gap={0}
            >
              <Text textStyle="caption" tone="subtle">
                {nextUnitLabel}
              </Text>
              <Text textStyle="bodyStrong">{nextLabel}</Text>
            </Box>
            <Box as={ChevronRight} h={5} w={5} shrink={0} />
          </Button>
        </Flex>
      </Flex>
    </Surface>
  );
};

export default LogNavigator;
