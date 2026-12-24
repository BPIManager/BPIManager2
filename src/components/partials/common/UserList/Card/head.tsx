import type { ReactNode } from "react";
import RadarSectionChart from "@/components/partials/common/DashBoard/Radar";
import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";
import RoleBadge from "@/components/ui/complex/user/role-badge/role-badge";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import type { UserRoleInfo } from "@/types/users/profile";

type RadarValues = Record<string, number | { totalBpi: number }>;

interface UserCardHeadProps {
  user: {
    userName: string;
    profileImage: string | null;
    arenaClass: string | null;
    role: UserRoleInfo | null;
  };
  /** アリーナのクラスの横に添える IIDX ID 等 */
  sub: ReactNode;
  radar: object;
  viewerRadar: object;
}

/** ユーザー・ライバルのカードの上段。顔・名前・クラスと、自分に重ねたレーダー */
const UserCardHead = ({ user, sub, radar, viewerRadar }: UserCardHeadProps) => (
  <Flex align="center" gap={3}>
    <UserAvatar name={user.userName} src={user.profileImage} size="fluid" />
    <Flex flex={1} direction="col" gap={1} minW={0}>
      <Flex align="center" gap={1.5} minW={0}>
        <Text truncate textStyle="heading" tone="default">
          {user.userName}
        </Text>
        {user.role && <RoleBadge {...user.role} />}
      </Flex>
      <Flex align="center" gap={2}>
        <ArenaClassBadge arenaClass={user.arenaClass} />
        <Text textStyle="caption" numeric tone="muted">
          {sub}
        </Text>
      </Flex>
    </Flex>
    <Box h={20} w={20} shrink={0}>
      <RadarSectionChart
        data={viewerRadar as RadarValues}
        rivalData={radar as RadarValues}
        isMini
        miniHeight={80}
      />
    </Box>
  </Flex>
);

export default UserCardHead;
