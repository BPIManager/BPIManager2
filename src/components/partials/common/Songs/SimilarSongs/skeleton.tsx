import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

function SimilarSongsSkeleton() {
  return (
    <Flex direction="col" gap={2}>
      {Array.from({ length: 6 }).map((_, i) => (
        <Box asChild key={i} h={20} w="full">
          <Skeleton shape="control" />
        </Box>
      ))}
    </Flex>
  );
}

export default SimilarSongsSkeleton;
