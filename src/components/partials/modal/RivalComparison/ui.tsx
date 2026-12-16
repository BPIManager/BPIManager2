import { LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import FollowSection from "@/components/partials/common/FollowSection";

import { UserProfileData } from "@/types/users/profile";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex w="full" direction="col" gap={4}>
      <Flex
        direction={{ base: "col", md: "row" }}
        align="center"
        gap={{ base: 4, md: 6 }}
        textAlign={{ base: "center", md: "left" }}
      >
        <Box asChild h={24} w={24}>
          <Avatar frame="thick">
            <AvatarImage src={profile?.profileImage ?? undefined} />
            <AvatarFallback>{profile?.userName?.slice(0, 2)}</AvatarFallback>
          </Avatar>
        </Box>

        <Flex
          minW={0}
          flex={1}
          direction="col"
          align={{ base: "center", md: "start" }}
          gap={1}
        >
          <Flex
            wrap="wrap"
            align="center"
            justify={{ base: "center", md: "start" }}
            gap={2}
          >
            <Text as="h2" textStyle="display" tone="default">
              {profile?.userName}
            </Text>
            {profile?.role && <RoleBadge {...profile.role} />}
            {profile?.relationship?.isMutual && (
              <Box
                asChild
                bg="bpim-primary/10"
                textStyle="caption"
                tone="primary"
                borderColor="bpim-border"
                padX="sm"
                padY="none"
              >
                <Badge variant="secondary">{t("rivals.mutual")}</Badge>
              </Box>
            )}
          </Flex>
          <Text as="p" textStyle="body" numeric tone="muted">
            ID: {formatIIDXId(profile?.iidxId ?? "")}
          </Text>
          <Flex justify={{ base: "center", md: "start" }} gap={2}>
            <ArenaClassBadge
              arenaClass={profile?.stats[0]?.arenaClass || "N/A"}
            />
            <Box
              asChild
              bg="bpim-primary/10"
              tone="primary"
              borderColor="bpim-border"
              rounded="sm"
              padX="sm"
            >
              <Badge variant="secondary">
                ☆12 BPI: {profile?.stats[0]?.totalBpi?.toFixed(2) || "N/A"}
              </Badge>
            </Box>
          </Flex>
        </Flex>

        <Box w={{ base: "full", md: "auto" }}>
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
        </Box>
      </Flex>

      {profile?.profileText && (
        <Surface variant="tint" padding="md" w="full">
          <Text
            as="p"
            whitespace="pre-wrap"
            textStyle="body"
            prose
            tone="default"
          >
            {profile.profileText}
          </Text>
        </Surface>
      )}
    </Flex>
  );
};

export const SectionTitle = ({ icon: Icon, label }: SectionTitleProps) => (
  <Flex align="center" gap={2}>
    <Box asChild h={3} w={3} tone="muted">
      <Icon />
    </Box>
    <Text textStyle="label" tone="muted">
      {label}
    </Text>
  </Flex>
);
