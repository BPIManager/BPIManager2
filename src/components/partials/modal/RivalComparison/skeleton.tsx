import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

export const RivalHeaderSkeleton = () => (
  <Flex w="full" direction="col" gap={4}>
    <Flex direction={{ base: "col", md: "row" }} align="center" gap={4}>
      <Box asChild h={24} w={24} shrink={0}>
        <Skeleton shape="circle" />
      </Box>
      <Flex
        flex={1}
        direction="col"
        align={{ base: "center", md: "start" }}
        gap={2}
      >
        <Box asChild h={6} w={32}>
          <Skeleton />
        </Box>
        <Box asChild h={3} w={24}>
          <Skeleton />
        </Box>
        <Flex gap={2}>
          <Box asChild h={5} w={12}>
            <Skeleton />
          </Box>
          <Box asChild h={5} w={20}>
            <Skeleton />
          </Box>
        </Flex>
      </Flex>
      <Box asChild h={8} w={{ base: "full", md: 24 }}>
        <Skeleton shape="circle" />
      </Box>
    </Flex>
    <Box asChild h={16} w="full">
      <Skeleton shape="control" />
    </Box>
  </Flex>
);

export const RivalBodySkeleton = () => (
  <Flex direction="col" gap={6}>
    <Separator />
    <Flex direction="col" gap={3}>
      <Box asChild h={3} w={24}>
        <Skeleton />
      </Box>
      <Grid cols={{ base: 1, sm: 2 }} gap={4}>
        <Box asChild h={32}>
          <Skeleton shape="card" />
        </Box>
        <Box asChild h={32}>
          <Skeleton shape="card" />
        </Box>
      </Grid>
    </Flex>
    <Flex direction="col" gap={3}>
      <Box asChild h={3} w={32}>
        <Skeleton />
      </Box>
      <Box asChild h={{ base: 62.5, md: 75 }} w="full">
        <Skeleton shape="card" />
      </Box>
    </Flex>
    <Box asChild h={12} w="full">
      <Skeleton shape="card" />
    </Box>
  </Flex>
);
