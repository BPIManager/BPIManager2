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
      gap={5}
      py={1}
      className={className}
    >
      <Flex
        asChild
        group
        align="baseline"
        gap={1.5}
        transition="opacity"
        _hover={{ opacity: 80 }}
      >
        <Link href={`/users/${userId}/following`}>
          <Text
            fontFamily="mono"
            fontSize="base"
            fontWeight="bold"
            color="bpim-text"
          >
            {follows.following}
          </Text>
          <Text
            fontSize="xs"
            fontWeight="bold"
            color="bpim-muted"
            transition="colors"
            _groupHover={{ color: "bpim-text" }}
          >
            {t("profile.follow.following")}
          </Text>
        </Link>
      </Flex>

      <Flex
        asChild
        group
        align="baseline"
        gap={1.5}
        transition="opacity"
        _hover={{ opacity: 80 }}
      >
        <Link href={`/users/${userId}/followers`}>
          <Text
            fontFamily="mono"
            fontSize="base"
            fontWeight="bold"
            color="bpim-text"
          >
            {follows.followers}
          </Text>
          <Text
            fontSize="xs"
            fontWeight="bold"
            color="bpim-muted"
            transition="colors"
            _groupHover={{ color: "bpim-text" }}
          >
            {t("profile.follow.followers")}
          </Text>
        </Link>
      </Flex>
    </Flex>
  );
};

export default FollowStats;
