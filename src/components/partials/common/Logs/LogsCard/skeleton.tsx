import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

export const LogsCardSkeleton = () => {
  return (
    <Box
      w="full"
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-bg"
      p={4}
    >
      <Flex align="start" justify="between" mb={4}>
        <Flex direction="col" gap={2}>
          <Box asChild h={3} w={32}>
            <Skeleton />
          </Box>
          <Box asChild h={6} w={40}>
            <Skeleton />
          </Box>
        </Flex>
        <Box asChild h={8} w={24} rounded="md">
          <Skeleton />
        </Box>
      </Flex>

      <Flex direction="col" gap={2}>
        <Box asChild h={2.5} w={20} mb={1}>
          <Skeleton />
        </Box>
        <Grid cols={{ base: 1, md: 2 }} gap={2}>
          <Box asChild h={10} w="full" rounded="sm">
            <Skeleton />
          </Box>
          <Box asChild h={10} w="full" rounded="sm">
            <Skeleton />
          </Box>
        </Grid>
      </Flex>
    </Box>
  );
};

export const LogsGroupSkeleton = () => {
  return (
    <Box position="relative">
      <Flex align="center" gap={4} mb={4} position="relative" z={10}>
        <Box
          asChild
          display={{ base: "hidden", md: "block" }}
          h={3}
          w={3}
          rounded="full"
          shrink={0}
        >
          <Skeleton />
        </Box>
        <Box asChild h={7} w={48}>
          <Skeleton />
        </Box>
        <Box asChild h={5} w={16} rounded="full">
          <Skeleton />
        </Box>
      </Flex>

      <Box
        rounded="lg"
        border
        borderColor="bpim-border"
        bg="bpim-surface"
        p={4}
        mb={4}
        ml={{ md: 8 }}
      >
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
          <Box
            asChild
            display={{ base: "hidden", sm: "block" }}
            h={9}
            w={32}
            rounded="md"
          >
            <Skeleton />
          </Box>
        </Flex>
      </Box>

      <Flex direction="col" gap={3} ml={{ md: 8 }}>
        <LogsCardSkeleton />
        <LogsCardSkeleton />
      </Flex>
    </Box>
  );
};
