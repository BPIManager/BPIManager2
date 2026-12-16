import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

export const RivalHeaderSkeleton = () => (
  <Flex w="full" direction="col" gap={4}>
    <Flex direction={{ base: "col", md: "row" }} align="center" gap={4}>
      <Box asChild h={24} w={24} rounded="full" shrink={0}>
        <Skeleton />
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
      <Box asChild h={8} w={{ base: "full", md: 24 }} rounded="full">
        <Skeleton />
      </Box>
    </Flex>
    <Box asChild h={16} w="full" rounded="lg">
      <Skeleton />
    </Box>
  </Flex>
);

export const RivalBodySkeleton = () => (
  <Flex direction="col" gap={6}>
    <Box asChild bg="bpim-surface-2/60">
      <Separator />
    </Box>
    <Flex direction="col" gap={3}>
      <Box asChild h={3} w={24}>
        <Skeleton />
      </Box>
      <Grid cols={{ base: 1, sm: 2 }} gap={4}>
        <Box asChild h={32} rounded="xl">
          <Skeleton />
        </Box>
        <Box asChild h={32} rounded="xl">
          <Skeleton />
        </Box>
      </Grid>
    </Flex>
    <Flex direction="col" gap={3}>
      <Box asChild h={3} w={32}>
        <Skeleton />
      </Box>
      <Box asChild h={{ base: 62.5, md: 75 }} w="full" rounded="xl">
        <Skeleton />
      </Box>
    </Flex>
    <Box asChild h={12} w="full" rounded="xl">
      <Skeleton />
    </Box>
  </Flex>
);
