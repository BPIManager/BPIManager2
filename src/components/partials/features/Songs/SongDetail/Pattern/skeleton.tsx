import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

function PatternTabSkeleton() {
  return (
    <Flex direction="col" gap={3} mt={3}>
      <Box asChild h={9} w="full">
        <Skeleton />
      </Box>
      {Array.from({ length: 8 }).map((_, i) => (
        <Box asChild key={i} h={12} w="full">
          <Skeleton />
        </Box>
      ))}
    </Flex>
  );
}

export default PatternTabSkeleton;
