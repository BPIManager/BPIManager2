import { useRouter } from "next/router";
import dayjs from "@/lib/dayjs";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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

  const formatDateLabel = (dateString: string) => {
    if (type === "daily") return dayjs(dateString).tz().format("M月D日");
    if (type === "weekly") {
      const d = dayjs(dateString).tz();
      return `${d.startOf("isoWeek").format("M/D")}〜${d.endOf("isoWeek").format("M/D")}`;
    }
    if (type === "monthly") return dayjs(dateString).tz().format("YYYY年M月");
    return dayjs(dateString).tz().format("M/D HH:mm");
  };

  const formatCurrentLabel = (dateString: string | null) => {
    if (!dateString) return "-";
    if (type === "weekly") {
      const d = dayjs(dateString).tz();
      return `${d.startOf("isoWeek").format("M月D日")}〜${d.endOf("isoWeek").format("M月D日")}`;
    }
    if (type === "monthly") return dayjs(dateString).tz().format("YYYY年M月");
    if (type === "daily") return dayjs(dateString).tz().format("M月D日");
    return dayjs(dateString).tz().format("M月D日 HH:mm");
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
      ? "更新日時"
      : type === "weekly"
        ? "対象週"
        : type === "monthly"
          ? "対象月"
          : "対象日";

  return (
    <nav className="mb-4 flex w-full items-center justify-between gap-0 rounded-xl border border-bpim-border bg-bpim-bg p-2">
      <Inline gap="none" align="stretch" justify="start" grow>
        <Button
          variant="ghost"
          size="sm"
          group={true}
          display={"flex"}
          height={"auto"}
          align={"center"}
          paddingX={"md"}
          foreground={"muted"}
          hoverBackground={"overlay-muted"}
          hoverForeground={"primary"}
          opacity={!hasPrev ? 30 : undefined}
          disabled={!hasPrev}
          onClick={() => prevVal && navigateTo(prevVal)}
        >
          <ChevronLeft className="h-5 w-5 shrink-0" />
          <Stack asChild align="start" gap="none">
            <div className="ml-2 hidden md:flex">
              <Text
                variant="inherit"
                size="10px"
                color="subtle"
                tracking="tighter"
                transform="uppercase"
              >
                {prevUnitLabel}
              </Text>
              <Text variant="inherit" size="xs" weight="bold" leading="tight">
                {prevLabel}
              </Text>
            </div>
          </Stack>
        </Button>
      </Inline>

      <Stack
        gap="none"
        align="center"
        paddingX="xl"
        textAlign="center"
        noShrink
      >
        <Text variant="eyebrow">{currentUnitLabel}</Text>
        <Text wrap="nowrap" variant="strong" family="mono">
          {formatCurrentLabel(pagination.current.createdAt)}
        </Text>
      </Stack>

      <Inline gap="none" align="stretch" justify="end" grow>
        <Button
          variant="ghost"
          size="sm"
          group={true}
          display={"flex"}
          height={"auto"}
          align={"center"}
          paddingX={"md"}
          foreground={"muted"}
          hoverBackground={"overlay-muted"}
          hoverForeground={"primary"}
          opacity={!hasNext ? 30 : undefined}
          disabled={!hasNext}
          onClick={() => nextVal && navigateTo(nextVal)}
        >
          <Stack asChild align="end" gap="none">
            <div className="mr-2 hidden md:flex">
              <Text
                variant="inherit"
                size="10px"
                color="subtle"
                tracking="tighter"
                transform="uppercase"
              >
                {nextUnitLabel}
              </Text>
              <Text variant="inherit" size="xs" weight="bold" leading="tight">
                {nextLabel}
              </Text>
            </div>
          </Stack>
          <ChevronRight className="h-5 w-5 shrink-0" />
        </Button>
      </Inline>
    </nav>
  );
};

export default LogNavigator;
