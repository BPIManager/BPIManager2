import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Grid from "@/components/ui/complex/layout/box/grid";

export const LogsCardSkeleton = () => {
  return (
    <Surface
      display="flex"
      variant="sunken"
      padding="lg"
      direction="col"
      gap={4}
      w="full"
    >
      <Flex align="start" justify="between">
        <Flex direction="col" gap={2}>
          <Box asChild h={3} w={32}>
            <Skeleton />
          </Box>
          <Box asChild h={6} w={40}>
            <Skeleton />
          </Box>
        </Flex>
        <Box asChild h={8} w={24}>
          <Skeleton />
        </Box>
      </Flex>

      <Flex direction="col" gap={2}>
        <Box asChild h={2.5} w={20}>
          <Skeleton />
        </Box>
        <Grid cols={{ base: 1, md: 2 }} gap={2}>
          <Box asChild h={10} w="full">
            <Skeleton />
          </Box>
          <Box asChild h={10} w="full">
            <Skeleton />
          </Box>
        </Grid>
      </Flex>
    </Surface>
  );
};

export const LogsGroupSkeleton = () => {
  return (
    <Flex direction="col" gap={4} position="relative">
      <Flex align="center" gap={4} position="relative" z={10}>
        <Box
          asChild
          display={{ base: "hidden", md: "block" }}
          h={3}
          w={3}
          shrink={0}
        >
          <Skeleton shape="circle" />
        </Box>
        <Box asChild h={7} w={48}>
          <Skeleton />
        </Box>
        <Box asChild h={5} w={16}>
          <Skeleton shape="circle" />
        </Box>
      </Flex>

      <Flex direction="col" gap={4} padL={{ md: "2xl" }}>
        <Surface padding="lg">
          <Flex
            direction={{ base: "col", sm: "row" }}
            gap={4}
            align={{ sm: "center" }}
            justify={{ sm: "between" }}
          >
            <Flex gap={8}>
              <Flex direction="col" gap={2}>
                <Box asChild h={2.5} w={12}>
                  <Skeleton />
                </Box>
                <Box asChild h={5} w={24}>
                  <Skeleton />
                </Box>
              </Flex>
              <Flex direction="col" gap={2}>
                <Box asChild h={2.5} w={12}>
                  <Skeleton />
                </Box>
                <Box asChild h={5} w={20}>
                  <Skeleton />
                </Box>
              </Flex>
            </Flex>
            <Box asChild display={{ base: "hidden", sm: "block" }} h={9} w={32}>
              <Skeleton />
            </Box>
          </Flex>
        </Surface>

        <Flex direction="col" gap={3}>
          <LogsCardSkeleton />
          <LogsCardSkeleton />
        </Flex>
      </Flex>
    </Flex>
  );
};
