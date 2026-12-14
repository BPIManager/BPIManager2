import { memo } from "react";
import { Lock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TopRankersRankingEntry } from "@/types/users/ranking";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface TopRankersRankingRowProps {
  entry: TopRankersRankingEntry;
  onClick?: (userId: string) => void;
}

const TopRankersRankingRowComponent = ({
  entry,
  onClick,
}: TopRankersRankingRowProps) => {
  const { t } = useTranslation();
  const isPrivate = entry.isPublic === 0 && !entry.isSelf;
  const isClickable = !isPrivate && !!onClick;

  return (
    <div
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? () => onClick(entry.userId) : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") onClick(entry.userId);
            }
          : undefined
      }
      className={cn(
        "flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors",
        entry.isSelf
          ? "border-bpim-primary/50 bg-bpim-primary/10"
          : "border-bpim-border bg-bpim-surface-2/40",
        isPrivate && "opacity-50",
        isClickable && "cursor-pointer hover:bg-bpim-overlay/60",
      )}
    >
      <Text
        width="7"
        variant="muted-strong-small"
        align="right"
        family="mono"
        noShrink
      >
        #{entry.rank}
      </Text>

      {isPrivate ? (
        <Inline
          height="7"
          width="7"
          gap="none"
          align="center"
          justify="center"
          noShrink
          radius="full"
          border="default"
          surface="subtle"
        >
          <Lock className="h-3 w-3 text-bpim-muted" />
        </Inline>
      ) : (
        <Avatar className="h-7 w-7 shrink-0 border border-bpim-border">
          <AvatarImage src={entry.profileImage ?? ""} loading="lazy" />
          <AvatarFallback className="text-[10px]">
            {entry.userName.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
      )}

      <div className="min-w-0 flex-1">
        <Text
          variant="inherit"
          as="span"
          className={cn(
            "block truncate text-xs font-bold",
            entry.isSelf ? "text-bpim-primary" : "text-bpim-text",
          )}
        >
          {isPrivate ? "非公開ユーザー" : entry.userName}
        </Text>
        {!isPrivate && entry.arenaClass && (
          <ArenaClassBadge arenaClass={entry.arenaClass} size="sm" />
        )}
      </div>

      <Stack gap="none" align="center" noShrink>
        <Text
          variant="inherit"
          size="9px"
          color="muted"
          leading="none"
          marginBottom="micro"
        >
          {t("ranking.topRankers.holdCount")}
        </Text>
        <Inline
          asChild
          inline
          align="center"
          justify="center"
          radius="sm"
          border="default"
          paddingX="sm"
          paddingY="micro"
        >
          <Text
            minWidth="11"
            className="bg-bpim-overlay/40"
            as="div"
            variant="strong-small"
            family="mono"
          >
            {entry.holdCount.toLocaleString()}
          </Text>
        </Inline>
      </Stack>
    </div>
  );
};

const TopRankersRankingRow = memo(TopRankersRankingRowComponent);

export default TopRankersRankingRow;
