import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";

function PracticeListSkeleton() {
  return Array.from({ length: 6 }).map((_, i) => (
    <li key={i}>
      <Box asChild h={20} w="full" rounded="lg">
        <Skeleton />
      </Box>
    </li>
  ));
}

export default PracticeListSkeleton;
