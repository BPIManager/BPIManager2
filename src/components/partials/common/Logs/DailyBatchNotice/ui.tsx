import { Info, LayoutGrid } from "lucide-react";
import Link from "next/link";
import dayjs from "@/lib/dayjs";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
    <Box
      position="relative"
      mb={6}
      overflow="hidden"
      rounded="2xl"
      border
      borderColor="blue-800/50"
      bg="bpim-primary-dim/30"
      p={{ base: 4, md: 5 }}
    >
      <Box
        pointerEvents="none"
        position="absolute"
        right={-5}
        top={-5}
        color="bpim-text/10"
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
          <Flex
            h={{ base: 10, md: 12 }}
            w={{ base: 10, md: 12 }}
            shrink={0}
            align="center"
            justify="center"
            rounded="full"
            border
            borderColor="blue-700/50"
            bg="bpim-primary-dim/60"
            color="bpim-primary"
          >
            <Box as={Info} h={{ base: 5, md: 6 }} w={{ base: 5, md: 6 }} />
          </Flex>

          <Box flex={1}>
            <Flex mb={1} wrap="wrap" align="center" gap={3}>
              <Text
                fontSize={{ base: "base", md: "lg" }}
                fontWeight="bold"
                color="bpim-text"
              >
                {dateStr}
              </Text>
              <Box
                asChild
                rounded="full"
                bg="bpim-primary-dim"
                px={3}
                py={0.5}
                fontSize="xs"
                fontWeight="bold"
                color="bpim-primary"
                _hover={{ bg: "bpim-primary-dim" }}
              >
                <Badge>
                  {currentIndex} / {dailyBatchIds.length} 回目の更新
                </Badge>
              </Box>
            </Flex>
            <Text
              as="p"
              fontSize={{ base: "xs", md: "sm" }}
              color="bpim-muted"
              whitespace={{ md: "nowrap" }}
            >
              合計{dailyBatchIds.length}回のスコア更新が記録されています。
            </Text>
          </Box>
        </Flex>

        <Box
          asChild
          group
          w={{ base: "full", md: "auto" }}
          bg="bpim-primary"
          fontWeight="bold"
          color="bpim-text"
          shadow="md"
          transition="all"
          duration={200}
          px={{ md: 6 }}
          _hover={{ translateY: -0.5, bg: "bpim-primary", shadow: "lg" }}
        >
          <Button asChild size="lg">
            <Link
              href={`/users/${userId as string}/logs/${version}/summary/${dateStr}`}
            >
              <Box as={LayoutGrid} mr={2} h={4} w={4} />
              一日のまとめを見る
            </Link>
          </Button>
        </Box>
      </Flex>
    </Box>
  );
};

export default DailyBatchNotice;
