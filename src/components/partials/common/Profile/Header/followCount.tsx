import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import type { FollowListType } from "@/components/partials/modal/FollowList";

const FollowStats = ({
  follows,
  onOpen,
}: {
  follows: { following: number; followers: number };
  onOpen: (type: FollowListType) => void;
}) => {
  const { t } = useTranslation();
  const items = [
    { type: "following", count: follows.following },
    { type: "followers", count: follows.followers },
  ] as const;
  return (
    <Flex align="center" gap={4} padY="xs">
      {items.map((item) => (
        <TextLink
          key={item.type}
          as="button"
          type="button"
          onClick={() => onOpen(item.type)}
          variant="fade"
          tone="default"
          group
          align="baseline"
          gap={1.5}
          cursor="pointer"
        >
          <Text textStyle="title" numeric tone="default">
            {item.count}
          </Text>
          <Text hoverTone="default" textStyle="bodyStrong" tone="muted">
            {t(
              item.type === "following"
                ? "profile.follow.following"
                : "profile.follow.followers",
            )}
          </Text>
        </TextLink>
      ))}
    </Flex>
  );
};

export default FollowStats;
