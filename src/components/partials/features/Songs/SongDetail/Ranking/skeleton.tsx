import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/box/box";
import Flex from "@/components/ui/complex/box/flex";

function RankingTabSkeleton() {
  return (
    <Flex direction="col" gap={2}>
      {Array.from({ length: 8 }).map((_, i) => (
        <Box asChild key={i} h={12} w="full" rounded="lg">
          <Skeleton />
        </Box>
      ))}
    </Flex>
  );
}

export default RankingTabSkeleton;
