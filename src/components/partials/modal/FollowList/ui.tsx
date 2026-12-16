import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import Link from "next/link";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import PrivateAccountBadge from "@/components/ui/complex/user/private-account-badge/private-account-badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

interface FollowUser {
  userId: string;
  profileImage: string | null;
  userName: string | null;
  arenaClass: string | null;
  totalBpi: number | null;
  isPublic: boolean;
}

const UserFollowCard = ({
  user,
  permission,
}: {
  user: FollowUser;
  /** 自分の非公開アカウントのフォロワー一覧でのみ指定する閲覧権限の状態 */
  permission?: "pending" | "approved";
}) => {
  const { t } = useTranslation();
  const isMasked = user.userId === "";

  const UserInfo = (
    <Flex flex={1} align="center" gap={4}>
      <UserAvatar name={user.userName} src={user.profileImage} size={12} />
      <Flex direction="col" align="start" gap={0}>
        <Flex
          as="span"
          align="center"
          gap={1.5}
          textStyle="heading"
          tone="default"
        >
          {user.userName}
          {!isMasked && !user.isPublic && <PrivateAccountBadge size="xs" />}
          {permission && (
            <Box asChild h={4} padX="sm" textStyle="label">
              <Badge
                variant={permission === "approved" ? "secondary" : "outline"}
              >
                {t(
                  permission === "approved"
                    ? "viewPermissions.badge.approved"
                    : "viewPermissions.badge.pending",
                )}
              </Badge>
            </Box>
          )}
        </Flex>
        <Flex align="center" gap={2}>
          <ArenaClassBadge arenaClass={user.arenaClass} size="sm" />
          <Text textStyle="bodyStrong" numeric tone="primary">
            総合BPI: {user.totalBpi?.toFixed(2) ?? "N/A"}
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );

  const frame = {
    variant: "inset",
    shape: "card",
    padding: "lg",
    display: "flex",
    w: "full",
    align: "center",
    justify: "between",
  } as const;

  return isMasked ? (
    <Surface {...frame}>{UserInfo}</Surface>
  ) : (
    <Surface asChild interactive {...frame}>
      <Link href={`/users/${user.userId}`}>{UserInfo}</Link>
    </Surface>
  );
};

export default UserFollowCard;
