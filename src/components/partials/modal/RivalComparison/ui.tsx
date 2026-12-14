import { LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import FollowSection from "@/components/partials/common/FollowSection";

import { UserProfileData } from "@/types/users/profile";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface RivalHeaderProps {
  profile: UserProfileData | null | undefined;
  isUpdating: boolean;
  onToggleFollow: () => void;
}

interface SectionTitleProps {
  icon: LucideIcon;
  label: string;
}

export const RivalHeader = ({
  profile,
  isUpdating,
  onToggleFollow,
}: RivalHeaderProps) => {
  const { t } = useTranslation();
  return (
    <Stack gap="xl" fullWidth>
      <Stack
        mdTextAlign="left"
        gap="xl"
        align="center"
        textAlign="center"
        rowAt="md"
        mdGap="3xl"
      >
        <Avatar className="h-24 w-24 border-2 border-bpim-border">
          <AvatarImage src={profile?.profileImage ?? undefined} />
          <AvatarFallback>{profile?.userName?.slice(0, 2)}</AvatarFallback>
        </Avatar>

        <Stack
          gap="xs"
          align="center"
          minWidth="0"
          grow
          rowAlign="start"
          rowAt="md"
        >
          <Inline
            mdJustify="start"
            gap="md"
            wrap
            align="center"
            justify="center"
          >
            <Text
              variant="inherit"
              as="h2"
              size="xl"
              weight="bold"
              color="text"
              tracking="tight"
            >
              {profile?.userName}
            </Text>
            {profile?.role && <RoleBadge {...profile.role} />}
            {profile?.relationship?.isMutual && (
              <Badge
                variant="secondary"
                className="bg-bpim-primary/10 text-bpim-primary border-bpim-border px-2 py-0 text-[10px]"
              >
                {t("rivals.mutual")}
              </Badge>
            )}
          </Inline>
          <Text as="p" variant="supporting" tracking="wider" family="mono">
            ID: {formatIIDXId(profile?.iidxId ?? "")}
          </Text>
          <Inline
            mdJustify="start"
            gap="md"
            align="stretch"
            justify="center"
            marginTop="xs"
          >
            <ArenaClassBadge
              arenaClass={profile?.stats[0]?.arenaClass || "N/A"}
            />
            <Badge
              variant="secondary"
              className="bg-bpim-primary/10 text-bpim-primary border-bpim-border rounded-sm px-2"
            >
              ☆12 BPI: {profile?.stats[0]?.totalBpi?.toFixed(2) || "N/A"}
            </Badge>
          </Inline>
        </Stack>

        <div className="w-full md:w-auto">
          <FollowSection
            onModal
            userId={profile?.userId ?? ""}
            isUpdating={isUpdating}
            relationship={
              profile?.relationship ?? {
                isFollowing: false,
                isFollowed: false,
                isSelf: false,
                isMutual: false,
                isFollowedBy: false,
              }
            }
            onToggle={onToggleFollow}
          />
        </div>
      </Stack>

      {profile?.profileText && (
        <div className="w-full rounded-lg bg-bpim-surface-2/60 p-3">
          <Text
            variant="inherit"
            as="p"
            size="xs"
            color="text"
            leading="relaxed"
            wrap="pre-wrap"
          >
            {profile.profileText}
          </Text>
        </div>
      )}
    </Stack>
  );
};

export const SectionTitle = ({ icon: Icon, label }: SectionTitleProps) => (
  <Inline gap="md" align="center">
    <Icon className="h-3 w-3 text-bpim-muted" />
    <Text variant="eyebrow">{label}</Text>
  </Inline>
);
