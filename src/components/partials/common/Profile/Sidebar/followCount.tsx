import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import Link from "next/link";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const FollowStats = ({
  userId,
  follows,
  className,
}: {
  userId: string;
  follows: { following: number; followers: number };
  className?: string;
}) => {
  const { t } = useTranslation();
  return (
    <Flex
      justify={{ lg: "center" }}
      align="center"
      gap={4}
      padY="xs"
      className={className}
    >
      <TextLink
        asChild
        variant="fade"
        tone="default"
        group
        align="baseline"
        gap={1.5}
      >
        <Link href={`/users/${userId}/following`}>
          <Text textStyle="title" numeric tone="default">
            {follows.following}
          </Text>
          <Text hoverTone="default" textStyle="bodyStrong" tone="muted">
            {t("profile.follow.following")}
          </Text>
        </Link>
      </TextLink>

      <TextLink
        asChild
        variant="fade"
        tone="default"
        group
        align="baseline"
        gap={1.5}
      >
        <Link href={`/users/${userId}/followers`}>
          <Text textStyle="title" numeric tone="default">
            {follows.followers}
          </Text>
          <Text hoverTone="default" textStyle="bodyStrong" tone="muted">
            {t("profile.follow.followers")}
          </Text>
        </Link>
      </TextLink>
    </Flex>
  );
};

export default FollowStats;
