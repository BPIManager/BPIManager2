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
        <Box asChild h={24} w={24} border={2} borderColor="bpim-border">
          <Avatar>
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
            <Text as="h2" fontSize="xl" fontWeight="bold" color="bpim-text">
              {profile?.userName}
            </Text>
            {profile?.role && <RoleBadge {...profile.role} />}
            {profile?.relationship?.isMutual && (
              <Box
                asChild
                bg="bpim-primary/10"
                color="bpim-primary"
                borderColor="bpim-border"
                px={2}
                py={0}
                fontSize="2xs"
              >
                <Badge variant="secondary">{t("rivals.mutual")}</Badge>
              </Box>
            )}
          </Flex>
          <Text as="p" fontFamily="mono" fontSize="xs" color="bpim-muted">
            ID: {formatIIDXId(profile?.iidxId ?? "")}
          </Text>
          <Flex mt={1} justify={{ base: "center", md: "start" }} gap={2}>
            <ArenaClassBadge
              arenaClass={profile?.stats[0]?.arenaClass || "N/A"}
            />
            <Box
              asChild
              bg="bpim-primary/10"
              color="bpim-primary"
              borderColor="bpim-border"
              rounded="sm"
              px={2}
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
        <Box w="full" rounded="lg" bg="bpim-surface-2/60" p={3}>
          <Text
            as="p"
            whitespace="pre-wrap"
            fontSize="xs"
            color="bpim-text"
            leading="relaxed"
          >
            {profile.profileText}
          </Text>
        </Box>
      )}
    </Flex>
  );
};

export const SectionTitle = ({ icon: Icon, label }: SectionTitleProps) => (
  <Flex align="center" gap={2}>
    <Box asChild h={3} w={3} color="bpim-muted">
      <Icon />
    </Box>
    <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
      {label}
    </Text>
  </Flex>
);
