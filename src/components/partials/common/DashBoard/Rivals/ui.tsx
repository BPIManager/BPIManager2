import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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

  const winRate = totalCount > 0 ? (win / totalCount) * 100 : 0;
  const drawRate = totalCount > 0 ? (draw / totalCount) * 100 : 0;
  const loseRate = totalCount > 0 ? (lose / totalCount) * 100 : 0;

  return (
    <Stack gap="xs">
      <Inline gap="none" align="center" justify="between">
        <Inline gap="md" align="center" minWidth="0">
          <Avatar className="h-5 w-5">
            <AvatarImage src={profileImage || ""} alt={userName} />
            <AvatarFallback className="text-[8px]">
              {userName.slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <Link
            href={`/rivals/${userId}`}
            className="truncate text-xs font-bold text-bpim-text transition-colors hover:text-bpim-primary"
          >
            {userName}
          </Link>
        </Inline>
        <Text
          wrap="nowrap"
          variant="inherit"
          size="10px"
          weight="bold"
          color="muted"
        >
          {totalCount}
          {t("dashboard.songUnit")}
        </Text>
      </Inline>

      <div className="relative h-5 w-full overflow-hidden rounded-sm bg-bpim-surface-2/60">
        <Inline height="full" gap="none" align="center" fullWidth>
          <div
            className="relative h-full bg-bpim-primary transition-all duration-1000 ease-out"
            style={{ width: `${winRate}%` }}
          >
            {winRate > 10 && (
              <Inline height="full" gap="none" align="center" justify="center">
                <Text variant="inherit" size="10px" weight="bold" color="white">
                  {win}
                </Text>
              </Inline>
            )}
          </div>

          <div
            className="relative h-full bg-bpim-overlay transition-all duration-1000 ease-out"
            style={{ width: `${drawRate}%` }}
          >
            {drawRate > 15 && (
              <Inline height="full" gap="none" align="center" justify="center">
                <Text variant="inherit" size="10px" weight="bold" color="white">
                  {draw}
                </Text>
              </Inline>
            )}
          </div>

          <div
            className="relative h-full bg-bpim-danger transition-all duration-1000 ease-out"
            style={{ width: `${loseRate}%` }}
          >
            {loseRate > 10 && (
              <Inline height="full" gap="none" align="center" justify="center">
                <Text variant="inherit" size="10px" weight="bold" color="white">
                  {lose}
                </Text>
              </Inline>
            )}
          </div>
        </Inline>

        {winRate <= 10 && win > 0 && (
          <Text
            as="span"
            variant="inherit"
            size="10px"
            weight="bold"
            color="yellow-400"
            className="pointer-events-none absolute left-0.5 top-1/2 -translate-y-1/2"
          >
            {win}
          </Text>
        )}
        {loseRate <= 10 && lose > 0 && (
          <Text
            className="pointer-events-none absolute right-0.5 top-1/2 -translate-y-1/2"
            variant="inherit"
            size="10px"
            weight="bold"
            color="primary"
          >
            {lose}
          </Text>
        )}
      </div>
    </Stack>
  );
};

export default RivalComparisonRow;
