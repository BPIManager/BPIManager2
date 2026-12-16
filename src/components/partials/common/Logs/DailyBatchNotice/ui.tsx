import { Info, LayoutGrid } from "lucide-react";
import Link from "next/link";
import dayjs from "@/lib/dayjs";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Surface
      position="relative"
      overflow="hidden"
      variant="accent"
      padding="lg"
    >
      <Box
        pointerEvents="none"
        position="absolute"
        right={-5}
        top={-5}
        tone="muted"
        aria-hidden="true"
      >
        <LayoutGrid size={120} />
      </Box>

      <Flex
        position="relative"
        z={10}
        direction={{ base: "col", md: "row" }}
        align={{ base: "stretch", md: "center" }}
        justify="between"
        gap={{ base: 4, md: 8 }}
      >
        <Flex flex={1} align="center" gap={4}>
          <Surface
            display="flex"
            variant="accent"
            shape="pill"
            h={{ base: 10, md: 12 }}
            w={{ base: 10, md: 12 }}
            shrink={0}
            align="center"
            justify="center"
            tone="primary"
          >
            <Box as={Info} h={{ base: 5, md: 6 }} w={{ base: 5, md: 6 }} />
          </Surface>

          <Flex direction="col" gap={1} flex={1}>
            <Flex wrap="wrap" align="center" gap={3}>
              <Text textStyle="title" tone="default">
                {dateStr}
              </Text>
              <Box asChild>
                <Badge>
                  {currentIndex} / {dailyBatchIds.length} 回目の更新
                </Badge>
              </Box>
            </Flex>
            <Text
              as="p"
              textStyle="body"
              tone="muted"
              whitespace={{ md: "nowrap" }}
            >
              合計{dailyBatchIds.length}回のスコア更新が記録されています。
            </Text>
          </Flex>
        </Flex>

        <Box
          asChild
          group
          w={{ base: "full", md: "auto" }}
          textStyle="strong"
          tone="default"
        >
          <Button asChild size="lg">
            <Link
              href={`/users/${userId as string}/logs/${version}/summary/${dateStr}`}
            >
              <Box as={LayoutGrid} h={4} w={4} />
              一日のまとめを見る
            </Link>
          </Button>
        </Box>
      </Flex>
    </Surface>
  );
};

export default DailyBatchNotice;
