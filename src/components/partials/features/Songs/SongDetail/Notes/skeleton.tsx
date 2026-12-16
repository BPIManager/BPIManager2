import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

function NotesSkeleton() {
  return (
    <Flex direction="col" gap={2}>
      {Array.from({ length: 3 }).map((_, i) => (
        <Box asChild key={i} h={20} w="full">
          <Skeleton shape="card" />
        </Box>
      ))}
    </Flex>
  );
}

export default NotesSkeleton;
