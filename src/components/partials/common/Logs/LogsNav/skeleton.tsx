import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Flex from "@/components/ui/complex/layout/box/flex";

const LogNavigatorSkeleton = () => (
  <Surface
    display="flex"
    variant="sunken"
    padding="md"
    mb={6}
    w="full"
    align="center"
    justify="between"
  >
    <Box flex={1}>
      <Box asChild h={10} w={{ base: 15, md: 30 }}>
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
      <Box asChild h={10} w={{ base: 15, md: 30 }}>
        <Skeleton />
      </Box>
    </Flex>
  </Surface>
);

export default LogNavigatorSkeleton;
