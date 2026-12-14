import Link from "next/link";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";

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
    <div
      className={cn(
        "flex lg:justify-center items-center gap-5 py-1",
        className,
      )}
    >
      <Link
        href={`/users/${userId}/following`}
        className="group flex items-baseline gap-1.5 transition-opacity hover:opacity-80"
      >
        <Text
          variant="inherit"
          size="base"
          weight="bold"
          color="text"
          family="mono"
        >
          {follows.following}
        </Text>
        <Text
          groupHoverColor="text"
          transition="colors"
          variant="muted-strong-small"
        >
          {t("profile.follow.following")}
        </Text>
      </Link>

      <Link
        href={`/users/${userId}/followers`}
        className="group flex items-baseline gap-1.5 transition-opacity hover:opacity-80"
      >
        <Text
          variant="inherit"
          size="base"
          weight="bold"
          color="text"
          family="mono"
        >
          {follows.followers}
        </Text>
        <Text
          groupHoverColor="text"
          transition="colors"
          variant="muted-strong-small"
        >
          {t("profile.follow.followers")}
        </Text>
      </Link>
    </div>
  );
};

export default FollowStats;
