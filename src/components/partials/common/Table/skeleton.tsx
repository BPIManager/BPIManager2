"use client";

import { Skeleton } from "@/components/ui/skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";

const SongItemSkeleton = () => {
  return (
    <Surface variant="divided" position="relative" w="full" overflow="hidden">
      <Swatch
        paint="rule"
        shape="square"
        position="absolute"
        left={0}
        top={0}
        bottom={0}
        w={1}
      />
      <Grid cols="[1fr_auto]" gap={1}>
        <Flex direction="col" gap={2} padL="lg" padR="md" padY="sm">
          <Box asChild h={3.5} w="[60%]">
            <Skeleton />
          </Box>

          <Flex align="center" gap={3}>
            <Box asChild h={4.5} w={6}>
              <Skeleton />
            </Box>
            <Box asChild h={3} w={25}>
              <Skeleton />
            </Box>
          </Flex>
        </Flex>

        <Flex align="center" pad={{ base: "sm", lg: "lg" }}>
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
    </Surface>
  );
};

const SongListSkeleton = () => {
  return (
    <Box w="full" pad="sm">
      <Box asChild overflow="hidden">
        <DashCard padding="none">
          {Array.from({ length: 15 }).map((_, i) => (
            <SongItemSkeleton key={i} />
          ))}
        </DashCard>
      </Box>
    </Box>
  );
};

export default SongListSkeleton;
