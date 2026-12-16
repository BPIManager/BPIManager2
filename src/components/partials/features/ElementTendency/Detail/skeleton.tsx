import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

function TendencyDetailSkeleton() {
  return (
    <Flex direction="col" gap={4}>
      <Box asChild h={28} rounded="2xl">
        <Skeleton />
      </Box>
      <Flex direction="col" gap={2}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Box asChild key={i} h={18} w="full" rounded="lg">
            <Skeleton />
          </Box>
        ))}
      </Flex>
    </Flex>
  );
}

export default TendencyDetailSkeleton;
