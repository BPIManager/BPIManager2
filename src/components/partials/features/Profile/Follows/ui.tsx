import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import Link from "next/link";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import PrivateAccountBadge from "@/components/ui/complex/user/private-account-badge/private-account-badge";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Box asChild h={12} w={12} border borderColor="bpim-border">
        <Avatar>
          <AvatarImage src={user.profileImage ?? ""} />
          <AvatarFallback>{user.userName?.slice(0, 2)}</AvatarFallback>
        </Avatar>
      </Box>
      <Flex direction="col" align="start" gap={0}>
        <Flex
          as="span"
          align="center"
          gap={1.5}
          fontSize="sm"
          fontWeight="bold"
          color="bpim-text"
        >
          {user.userName}
          {!isMasked && !user.isPublic && <PrivateAccountBadge size="xs" />}
          {permission && (
            <Box asChild h={4} px={1.5} fontSize="2xs" fontWeight="bold">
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
          <Text
            fontFamily="mono"
            fontSize="xs"
            fontWeight="bold"
            color="bpim-primary"
          >
            総合BPI: {user.totalBpi?.toFixed(2) ?? "N/A"}
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );

  const containerClass = cn(
    "flex w-full items-center justify-between rounded-xl border border-bpim-border bg-bpim-surface-2/60 p-4 transition-colors duration-200",
    isMasked ? "cursor-default" : "cursor-pointer hover:bg-bpim-overlay",
  );

  return isMasked ? (
    <div className={containerClass}>{UserInfo}</div>
  ) : (
    <Link href={`/users/${user.userId}`} className={containerClass}>
      {UserInfo}
    </Link>
  );
};

export default UserFollowCard;
