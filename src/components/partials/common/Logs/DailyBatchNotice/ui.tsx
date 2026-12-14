import { Info, LayoutGrid } from "lucide-react";
import Link from "next/link";
import dayjs from "@/lib/dayjs";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface DailyBatchNoticeProps {
  dailyBatchIds: string[];
  currentBatchId: string;
  createdAt: string;
  version: string;
}

const DailyBatchNotice = ({
  dailyBatchIds,
  currentBatchId,
  createdAt,
  version,
}: DailyBatchNoticeProps) => {
  const router = useRouter();
  const { userId } = router.query;

  if (dailyBatchIds.length <= 1) return null;

  const dateStr = dayjs(createdAt).tz().format("YYYY-MM-DD");
  const currentIndex = dailyBatchIds.indexOf(currentBatchId) + 1;

  return (
    <div className="relative mb-6 overflow-hidden rounded-2xl border border-blue-800/50 bg-bpim-primary-dim/30 p-4 md:p-5">
      <div
        className="pointer-events-none absolute -right-5 -top-5 text-bpim-text/10"
        aria-hidden="true"
      >
        <LayoutGrid size={120} />
      </div>

      <Stack
        position="relative"
        zIndex="10"
        gap="xl"
        align="stretch"
        justify="between"
        rowAt="md"
        rowAlign="center"
        mdGap="4xl"
      >
        <Inline gap="xl" align="center" grow>
          <Inline
            height="10"
            width="10"
            borderColor="blue-strong"
            background="primary-dim"
            mdHeight="12"
            mdWidth="12"
            foreground="primary"
            gap="none"
            align="center"
            justify="center"
            noShrink
            radius="full"
            border="default"
          >
            <Info className="h-5 w-5 md:h-6 md:w-6" />
          </Inline>

          <div className="flex-1">
            <Inline gap="lg" wrap align="center" marginBottom="xs">
              <Text
                mdSize="lg"
                variant="inherit"
                size="base"
                weight="bold"
                color="text"
                tracking="tight"
              >
                {dateStr}
              </Text>
              <Badge className="rounded-full bg-bpim-primary-dim px-3 py-0.5 text-xs font-bold text-bpim-primary hover:bg-bpim-primary-dim">
                {currentIndex} / {dailyBatchIds.length} 回目の更新
              </Badge>
            </Inline>
            <Text
              mdSize="sm"
              className="md:whitespace-nowrap"
              as="p"
              variant="supporting"
            >
              合計{dailyBatchIds.length}回のスコア更新が記録されています。
            </Text>
          </div>
        </Inline>

        <Button
          asChild
          variant="primary"
          size="lg"
          shadow="md"
          transition="all"
          group
          transitionDuration="normal"
          hoverLift="xs"
          hoverShadow="lg"
          mdPaddingX="3xl"
          weight="bold"
          responsiveWidth="md"
        >
          <Link
            href={`/users/${userId as string}/logs/${version}/summary/${dateStr}`}
          >
            <LayoutGrid className="mr-2 h-4 w-4" />
            一日のまとめを見る
          </Link>
        </Button>
      </Stack>
    </div>
  );
};

export default DailyBatchNotice;
