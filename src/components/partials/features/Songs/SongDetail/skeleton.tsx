import { Skeleton } from "@/components/ui/skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

function SongDetailSkeleton() {
  return (
    <Flex direction="col" gap={4}>
      <Flex
        asChild
        p={4}
        direction={{ base: "col", sm: "row" }}
        gap={4}
        align={{ sm: "start" }}
      >
        <DashCard>
          <Flex flex={1} direction="col" gap={3}>
            <Flex direction="col" gap={2}>
              <Box asChild h={6} w={56}>
                <Skeleton />
              </Box>
              <Box asChild h={5} w={20}>
                <Skeleton />
              </Box>
            </Flex>

            <Grid cols={2} gap={2}>
              {[...Array(4)].map((_, i) => (
                <Flex
                  key={i}
                  rounded="lg"
                  border
                  borderColor="bpim-border"
                  bg="bpim-overlay/40"
                  px={3}
                  py={2}
                  direction="col"
                  gap={1}
                >
                  <Box asChild h={2.5} w={10}>
                    <Skeleton />
                  </Box>
                  <Box asChild h={4} w={16}>
                    <Skeleton />
                  </Box>
                </Flex>
              ))}
            </Grid>
          </Flex>

          <Flex w={{ base: "full", sm: 96 }} shrink={0} direction="col" gap={2}>
            {[...Array(6)].map((_, i) => (
              <Box asChild key={i} h={5} w="full">
                <Skeleton />
              </Box>
            ))}
          </Flex>
        </DashCard>
      </Flex>

      <Flex direction="col" gap={2}>
        <Flex
          gap={1}
          rounded="lg"
          border
          borderColor="bpim-border"
          bg="bpim-surface"
          p={1}
        >
          {[...Array(4)].map((_, i) => (
            <Box asChild key={i} flex={1} h={8} rounded="md">
              <Skeleton />
            </Box>
          ))}
        </Flex>
        <Box asChild h={48} w="full" rounded="xl">
          <Skeleton />
        </Box>
      </Flex>
    </Flex>
  );
}

export default SongDetailSkeleton;
