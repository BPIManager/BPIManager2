import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const LogNavigatorSkeleton = () => (
  <Flex
    mb={6}
    w="full"
    align="center"
    justify="between"
    rounded="xl"
    border
    borderColor="bpim-border"
    bg="bpim-bg"
    p={2}
  >
    <Box flex={1}>
      <Box asChild h={10} w={{ base: 15, md: 30 }} rounded="md">
        <Skeleton />
      </Box>
    </Box>

    <Flex direction="col" align="center" gap={1} px={2}>
      <Box asChild h={2.5} w={10}>
        <Skeleton />
      </Box>
      <Box asChild h={3.5} w={{ base: 20, md: 30 }}>
        <Skeleton />
      </Box>
    </Flex>

    <Flex flex={1} justify="end">
      <Box asChild h={10} w={{ base: 15, md: 30 }} rounded="md">
        <Skeleton />
      </Box>
    </Flex>
  </Flex>
);

export default LogNavigatorSkeleton;
