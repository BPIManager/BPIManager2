import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { NearLoseSongItem } from "@/types/stats/nearLose";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface NearLoseRankItemProps {
  item: NearLoseSongItem;
  onClick: () => void;
}

const NearLoseRankItem = ({ item, onClick }: NearLoseRankItemProps) => {
  const { t } = useTranslation();
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "group relative flex items-center justify-between gap-3 border-b border-bpim-border p-3 pl-4 transition-colors",
        "cursor-pointer hover:bg-bpim-overlay/50",
        "before:absolute before:inset-y-0 before:left-0 before:z-10 before:w-1 before:bg-orange-400 before:content-['']",
      )}
    >
      <Inline gap="lg" align="center" minWidth="0" grow>
        <Avatar className="h-8 w-8 rounded-full bg-bpim-overlay">
          <AvatarImage
            src={String(item.rival.profileImage || "")}
            alt={item.rival.userName}
          />
          <AvatarFallback className="text-[10px]">
            {item.rival.userName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <Stack gap="none" minWidth="0">
          <Text variant="strong" truncate>
            {item.title}
          </Text>
          <Inline gap="xs" align="center">
            <Inline asChild align="center" radius="sm" paddingX="md">
              <Text
                className="h-3.5"
                style={{
                  backgroundColor: diffColors[item.difficulty] || "#1f2937",
                }}
                variant="inherit"
                size="9px"
                weight="bold"
                color="text"
                transform="uppercase"
              >
                {String(item.difficulty).charAt(0)}
              </Text>
            </Inline>
            <Text variant="supporting">{item.rival.userName}</Text>
          </Inline>
        </Stack>
      </Inline>

      <Inline noShrink textFamily="mono" gap="xl" align="center">
        <Stack gap="none" align="end">
          <Text variant="inherit" size="12px" color="muted" leading="none">
            My EX
          </Text>
          <Text variant="strong">{item.exScore}</Text>
        </Stack>
        <Stack gap="none" align="end">
          <Text
            variant="inherit"
            size="12px"
            weight="bold"
            color="warning"
            leading="none"
          >
            {t("dashboard.ranking.toBeat")}
          </Text>
          <Text variant="inherit" size="sm" weight="bold" color="warning">
            {item.exDiff}
            {t("dashboard.ranking.scoreUnit")}
          </Text>
        </Stack>
      </Inline>
    </div>
  );
};

export default NearLoseRankItem;
