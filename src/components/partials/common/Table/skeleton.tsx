"use client";

import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

const SongItemSkeleton = () => {
  return (
    <Box
      mb={2}
      w="full"
      borderL={4}
      borderColor="bpim-border"
      bg="bpim-surface-2/60"
    >
      <Grid cols="[1fr_auto]" gap={1}>
        <Flex direction="col" gap={2} px={3} py={2}>
          <Box asChild h={3.5} w="[60%]">
            <Skeleton />
          </Box>

          <Flex mt={1} align="center" gap={3}>
            <Box asChild h={4.5} w={6} rounded="sm">
              <Skeleton />
            </Box>
            <Box asChild h={3} w={25}>
              <Skeleton />
            </Box>
          </Flex>
        </Flex>

        <Flex align="center" bg="bpim-bg/20" p={{ base: 2, lg: 4 }}>
          <Flex align="center" gap={4}>
            <Flex direction="col" align="end" gap={1}>
              <Box asChild h={2} w={4}>
                <Skeleton />
              </Box>
              <Box asChild h={5} w={10}>
                <Skeleton />
              </Box>
            </Flex>
            <Flex direction="col" align="end" gap={1}>
              <Box asChild h={2} w={4}>
                <Skeleton />
              </Box>
              <Box asChild h={5} w={11}>
                <Skeleton />
              </Box>
            </Flex>
          </Flex>
        </Flex>
      </Grid>
    </Box>
  );
};

const SongListSkeleton = () => {
  return (
    <Box w="full" p={2}>
      {Array.from({ length: 15 }).map((_, i) => (
        <SongItemSkeleton key={i} />
      ))}
    </Box>
  );
};

export default SongListSkeleton;
