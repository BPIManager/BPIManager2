import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";
import Link from "next/link";
import { useTranslation } from "@/hooks/common/useTranslation";
import StackedBar from "@/components/ui/complex/data/stacked-bar/stacked-bar";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

interface RivalComparisonRowProps {
  rival: {
    userId: string;
    userName: string;
    profileImage?: string | null;
    stats: {
      win: number;
      lose: number;
      draw: number;
      totalCount: number;
    };
  };
}

const RivalComparisonRow = ({ rival }: RivalComparisonRowProps) => {
  const { t } = useTranslation();
  const { userName, profileImage, userId } = rival;
  const { win, lose, draw, totalCount } = rival.stats;
  const margin = win - lose;

  return (
    <Flex direction="col" gap={1}>
      <Flex align="center" justify="between">
        <Flex align="center" gap={2} minW={0}>
          <UserAvatar
            name={userName}
            src={profileImage}
            size={5}
            frame="default"
          />
          <TextLink
            variant="quiet"
            asChild
            truncate
            textStyle="bodyStrong"
            tone="default"
          >
            <Link href={`/rivals/${userId}`}>{userName}</Link>
          </TextLink>
        </Flex>
        <Flex align="baseline" gap={2} whitespace="nowrap">
          <Text textStyle="caption" tone="muted">
            {totalCount}
            {t("dashboard.songUnit")}
          </Text>
          <Text
            textStyle="title"
            numeric
            tone={margin > 0 ? "default" : "muted"}
          >
            {margin > 0 ? "+" : ""}
            {margin}
          </Text>
        </Flex>
      </Flex>

      <StackedBar
        midline
        segments={[
          { count: win, tone: "primary" },
          { count: draw, tone: "neutral" },
          { count: lose, tone: "overlay" },
        ]}
      />
    </Flex>
  );
};

export default RivalComparisonRow;
