import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const UserRecommendationCardSkeleton = () => {
  return (
    <Flex
      minH={{ base: 35, md: 45 }}
      w="full"
      align="stretch"
      justify="between"
      gap={{ base: 3, md: 6 }}
      rounded="2xl"
      border
      borderColor="bpim-border"
      bg="bpim-bg/40"
      pad={{ base: "md", md: "lg" }}
    >
      <Flex
        flex={1}
        direction="col"
        justify="start"
        gap={{ base: 3, md: 4 }}
        padY="xs"
      >
        <Flex w="full" align="center" gap={3}>
          <Box asChild h={{ base: 10, md: 12 }} w={{ base: 10, md: 12 }}>
            <Skeleton shape="circle" />
          </Box>
          <Flex flex={1} direction="col" gap={2}>
            <Box asChild h={3.5} w="[60%]">
              <Skeleton />
            </Box>
            <Box asChild h={2.5} w="[40%]">
              <Skeleton />
            </Box>
          </Flex>
        </Flex>
        <Flex direction="col" gap={2} w="full">
          <Box asChild h={2} w={7.5}>
            <Skeleton />
          </Box>
          <Flex align="end" gap={2}>
            <Box asChild h={6} w={15}>
              <Skeleton />
            </Box>
            <Box asChild h={3} w={7.5}>
              <Skeleton />
            </Box>
          </Flex>
        </Flex>
        <Flex direction="col" gap={2} w="full">
          <Box asChild h={2} w={10}>
            <Skeleton />
          </Box>
          <Box asChild h={2.5} w="full">
            <Skeleton />
          </Box>
        </Flex>
      </Flex>
      <Box
        asChild
        h={{ base: 25, sm: 30, md: 35 }}
        w={{ base: 25, sm: 30, md: 35 }}
        self="center"
      >
        <Skeleton shape="card" />
      </Box>
    </Flex>
  );
};

export default UserRecommendationCardSkeleton;
