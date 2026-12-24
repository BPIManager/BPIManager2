import { Skeleton } from "@/components/ui/skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const ROWS = 8;

export const LogsListSkeleton = () => (
  <Flex direction="col" gap={4}>
    <DashCard gap={3}>
      <Box asChild h={6} w={40}>
        <Skeleton />
      </Box>
      <Box asChild h={14} w={48}>
        <Skeleton />
      </Box>
    </DashCard>
    <DashCard gap={4}>
      {Array.from({ length: ROWS }, (_, i) => (
        <Flex key={i} align="center" gap={3}>
          <Box asChild h={10} w={8} shrink={0}>
            <Skeleton />
          </Box>
          <Box asChild h={8} flex={1}>
            <Skeleton />
          </Box>
          <Box asChild h={8} w={14} shrink={0}>
            <Skeleton />
          </Box>
        </Flex>
      ))}
    </DashCard>
  </Flex>
);
