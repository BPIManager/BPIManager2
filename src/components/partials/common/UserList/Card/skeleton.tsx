import { UserCardFrameSkeleton } from "@/components/ui/complex/user/user-card-frame/user-card-frame";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

/** 読み込み中のユーザー 1 枚。ライバルの一覧と共用する */
const UserRecommendationCardSkeleton = () => (
  <UserCardFrameSkeleton>
    <Flex align="center" gap={3}>
      <Flex flex={1} direction="col" gap={4}>
        <Flex align="center" gap={3}>
          <Box asChild h={9} w={9}>
            <Skeleton shape="circle" />
          </Box>
          <Flex flex={1} direction="col" gap={2}>
            <Box asChild h={4} w={25}>
              <Skeleton />
            </Box>
            <Box asChild h={3} w={16}>
              <Skeleton />
            </Box>
          </Flex>
        </Flex>
        <Box asChild h={8} w={28}>
          <Skeleton />
        </Box>
      </Flex>
      <Box asChild h={28} w={28}>
        <Skeleton shape="circle" />
      </Box>
    </Flex>
    <Box asChild h={5} w="full">
      <Skeleton />
    </Box>
  </UserCardFrameSkeleton>
);

export default UserRecommendationCardSkeleton;
