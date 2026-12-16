import { UserCardFrameSkeleton } from "@/components/ui/complex/user/user-card-frame/user-card-frame";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const RivalSummarySkeleton = () => (
  <Box asChild minH={35}>
    <UserCardFrameSkeleton>
      <Flex flex={1} direction="col" gap={4} padY="xs">
        <Flex w="full" align="center" gap={3}>
          <Box asChild h={{ base: 10, md: 12 }} w={{ base: 10, md: 12 }}>
            <Skeleton shape="circle" />
          </Box>
          <Flex flex={1} direction="col" gap={2}>
            <Box asChild h={4} w={25}>
              <Skeleton />
            </Box>
            <Flex gap={2}>
              <Box asChild h={4} w={10}>
                <Skeleton shape="circle" />
              </Box>
              <Box asChild h={3} w={16}>
                <Skeleton />
              </Box>
            </Flex>
          </Flex>
          <Flex direction="col" align="end" gap={1}>
            <Box asChild h={2.5} w={10}>
              <Skeleton />
            </Box>
            <Box asChild h={6} w={14}>
              <Skeleton />
            </Box>
          </Flex>
        </Flex>

        <Flex direction="col" gap={2}>
          <Flex justify="between">
            <Box asChild h={3} w={12}>
              <Skeleton />
            </Box>
            <Box asChild h={3} w={12}>
              <Skeleton />
            </Box>
          </Flex>
          <Box asChild h={1.5} w="full">
            <Skeleton shape="circle" />
          </Box>
          <Flex justify="between">
            <Box asChild h={2.5} w={10}>
              <Skeleton />
            </Box>
            <Box asChild h={2.5} w={14}>
              <Skeleton />
            </Box>
          </Flex>
        </Flex>
      </Flex>
      <Box
        asChild
        h={{ base: 22.5, sm: 27.5, md: 32.5 }}
        w={{ base: 22.5, sm: 27.5, md: 32.5 }}
        self="center"
      >
        <Skeleton shape="card" />
      </Box>
    </UserCardFrameSkeleton>
  </Box>
);

export default RivalSummarySkeleton;
