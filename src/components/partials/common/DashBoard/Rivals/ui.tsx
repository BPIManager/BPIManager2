import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { useTranslation } from "@/hooks/common/useTranslation";
import StackedBar from "@/components/ui/complex/data/stacked-bar/stacked-bar";
import Box from "@/components/ui/complex/layout/box/box";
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

  return (
    <Flex direction="col" gap={1}>
      <Flex align="center" justify="between">
        <Flex align="center" gap={2} minW={0}>
          <Box asChild h={5} w={5}>
            <Avatar>
              <AvatarImage src={profileImage || ""} alt={userName} />
              <Box asChild textStyle="caption">
                <AvatarFallback>{userName.slice(0, 2)}</AvatarFallback>
              </Box>
            </Avatar>
          </Box>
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
        <Text textStyle="label" tone="muted" whitespace="nowrap">
          {totalCount}
          {t("dashboard.songUnit")}
        </Text>
      </Flex>

      <StackedBar
        segments={[
          { count: win, tone: "primary" },
          { count: draw, tone: "neutral" },
          { count: lose, tone: "danger" },
        ]}
      />
    </Flex>
  );
};

export default RivalComparisonRow;
