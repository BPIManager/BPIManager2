import { useRouter } from "next/router";
import dayjs from "@/lib/dayjs";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
    <Flex
      as="nav"
      mb={4}
      w="full"
      align="center"
      justify="between"
      gap={0}
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-bg"
      p={2}
    >
      <Flex flex={1} justify="start">
        <Flex
          asChild
          group
          h="auto"
          align="center"
          px={2}
          color="bpim-muted"
          opacity={!hasPrev ? 30 : undefined}
          _hover={{ bg: "bpim-overlay/50", color: "bpim-primary" }}
        >
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasPrev}
            onClick={() => prevVal && navigateTo(prevVal)}
          >
            <Box as={ChevronLeft} h={5} w={5} shrink={0} />
            <Box
              ml={2}
              display={{ base: "hidden", md: "flex" }}
              direction="col"
              align="start"
              gap={0}
            >
              <Text fontSize="2xs" color="bpim-subtle">
                {prevUnitLabel}
              </Text>
              <Text fontSize="xs" fontWeight="bold" leading="tight">
                {prevLabel}
              </Text>
            </Box>
          </Button>
        </Flex>
      </Flex>

      <Flex
        direction="col"
        align="center"
        gap={0}
        px={4}
        textAlign="center"
        shrink={0}
      >
        <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
          {currentUnitLabel}
        </Text>
        <Text
          fontFamily="mono"
          fontSize="sm"
          fontWeight="bold"
          color="bpim-text"
          whitespace="nowrap"
        >
          {formatCurrentLabel(pagination.current.createdAt)}
        </Text>
      </Flex>

      <Flex flex={1} justify="end">
        <Flex
          asChild
          group
          h="auto"
          align="center"
          px={2}
          color="bpim-muted"
          opacity={!hasNext ? 30 : undefined}
          _hover={{ bg: "bpim-overlay/50", color: "bpim-primary" }}
        >
          <Button
            variant="ghost"
            size="sm"
            disabled={!hasNext}
            onClick={() => nextVal && navigateTo(nextVal)}
          >
            <Box
              mr={2}
              display={{ base: "hidden", md: "flex" }}
              direction="col"
              align="end"
              gap={0}
            >
              <Text fontSize="2xs" color="bpim-subtle">
                {nextUnitLabel}
              </Text>
              <Text fontSize="xs" fontWeight="bold" leading="tight">
                {nextLabel}
              </Text>
            </Box>
            <Box as={ChevronRight} h={5} w={5} shrink={0} />
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default LogNavigator;
