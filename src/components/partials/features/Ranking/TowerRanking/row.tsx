import { memo } from "react";
import { Lock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { TowerRankingEntry } from "@/types/users/ranking";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface TowerRankingRowProps {
  entry: TowerRankingEntry;
  onClick?: (userId: string) => void;
}

const TowerRankingRowComponent = ({ entry, onClick }: TowerRankingRowProps) => {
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
        {!isPrivate && entry.iidxId && (
          <Text variant="caption">{entry.iidxId}</Text>
        )}
      </div>

      <Inline gap="xs" align="center" noShrink>
        <Stack gap="none" align="center">
          <Text
            variant="inherit"
            size="9px"
            color="muted"
            leading="none"
            marginBottom="micro"
          >
            合計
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
              {entry.totalCount.toLocaleString()}
            </Text>
          </Inline>
        </Stack>
        <Stack gap="none" align="center">
          <Text
            variant="inherit"
            size="9px"
            color="muted"
            leading="none"
            marginBottom="micro"
          >
            鍵盤
          </Text>
          <Inline asChild inline align="center" justify="center">
            <div className="min-w-11 rounded-sm border border-bpim-primary bg-bpim-overlay/40 px-1.5 py-0.5 font-mono text-xs font-bold text-bpim-primary">
              {entry.keyCount.toLocaleString()}
            </div>
          </Inline>
        </Stack>
        <Stack gap="none" align="center">
          <Text
            variant="inherit"
            size="9px"
            color="muted"
            leading="none"
            marginBottom="micro"
          >
            スクラッチ
          </Text>
          <Inline asChild inline align="center" justify="center">
            <div className="min-w-11 rounded-sm border border-bpim-warning bg-bpim-overlay/40 px-1.5 py-0.5 font-mono text-xs font-bold text-bpim-warning">
              {entry.scratchCount.toLocaleString()}
            </div>
          </Inline>
        </Stack>
      </Inline>
    </div>
  );
};

const TowerRankingRow = memo(TowerRankingRowComponent);

export default TowerRankingRow;
