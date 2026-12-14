import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import Link from "next/link";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import PrivateAccountBadge from "@/components/partials/common/Badge/PrivateAccountBadge";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <Inline gap="xl" align="center" grow>
      <Avatar className="h-12 w-12 border border-bpim-border">
        <AvatarImage src={user.profileImage ?? ""} />
        <AvatarFallback>{user.userName?.slice(0, 2)}</AvatarFallback>
      </Avatar>
      <Stack gap="none" align="start">
        <Inline asChild align="center" gap="sm">
          <Text variant="strong">
            {user.userName}
            {!isMasked && !user.isPublic && <PrivateAccountBadge size="xs" />}
            {permission && (
              <Badge
                variant={permission === "approved" ? "secondary" : "outline"}
                className="h-4 px-1.5 text-[10px] font-bold"
              >
                {t(
                  permission === "approved"
                    ? "viewPermissions.badge.approved"
                    : "viewPermissions.badge.pending",
                )}
              </Badge>
            )}
          </Text>
        </Inline>
        <Inline gap="md" align="center">
          <ArenaClassBadge arenaClass={user.arenaClass} size="sm" />
          <Text
            variant="inherit"
            size="xs"
            weight="bold"
            color="primary"
            family="mono"
            transform="uppercase"
          >
            総合BPI: {user.totalBpi?.toFixed(2) ?? "N/A"}
          </Text>
        </Inline>
      </Stack>
    </Inline>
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
