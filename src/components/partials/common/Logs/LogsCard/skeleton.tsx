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
    <Flex direction="col" gap={2}>
      {Array.from({ length: ROWS }, (_, i) => (
        <DashCard key={i} padding="md">
          <Flex align="center" gap={4}>
            <Box asChild h={10} w={8} shrink={0}>
              <Skeleton />
            </Box>
            <Box asChild h={10} w={25} shrink={0}>
              <Skeleton />
            </Box>
            <Box asChild h={10} flex={1}>
              <Skeleton />
            </Box>
          </Flex>
        </DashCard>
      ))}
    </Flex>
  </Flex>
);
