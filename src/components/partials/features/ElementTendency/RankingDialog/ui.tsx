import { useEffect, useRef, type ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { Lock } from "lucide-react";
import { List, type ListImperativeAPI, type RowComponentProps } from "react-window";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AppTabsGroup } from "@/components/ui/complex/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { ElementRankingEntry } from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";

const ROW_HEIGHT = 48;
const ROW_GRID = "grid grid-cols-[2.5rem_minmax(0,1fr)_4rem_4rem] items-center gap-2 px-3";

const TABS = [
  { value: "rivals", label: "ライバル" },
  { value: "global", label: "全体" },
] as const;

type Scope = (typeof TABS)[number]["value"];

interface RowProps {
  rankings: ElementRankingEntry[];
  /** 差を測る相手の総合 BPI */
  base: number | null;
  onOpen: (userId: string) => void;
}

function RankingRow({ index, style, rankings, base, onOpen }: RowComponentProps<RowProps>) {
  const { rank, userId, userName, profileImage, totalBpi, isSelf, isTarget } = rankings[index];
  const isPrivate = userName === "-";
  const gap = base === null ? null : totalBpi - base;
  const inner = (
    <>
      <span className={cn("font-mono text-xs font-bold", rank <= 3 ? "text-yellow-500" : "text-bpim-muted")}>#{rank}</span>
      <span className="flex min-w-0 items-center gap-2">
        {isPrivate ? (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-bpim-border bg-bpim-surface-2/60">
            <Lock className="h-3 w-3 text-bpim-muted" aria-hidden />
          </span>
        ) : (
          <Avatar className="h-6 w-6 shrink-0 border border-bpim-border">
            <AvatarImage src={profileImage ?? ""} />
            <AvatarFallback className="text-[9px]">{userName.slice(0, 2)}</AvatarFallback>
          </Avatar>
        )}
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-xs font-bold text-bpim-text">{isPrivate ? "非公開ユーザー" : userName}</span>
          {isSelf && <span className="text-[10px] leading-none font-bold text-bpim-primary">あなた</span>}
        </span>
      </span>
      <span className="text-right font-mono text-xs font-bold text-bpim-text">{totalBpi.toFixed(2)}</span>
      <span className={cn("text-right font-mono text-xs font-bold", !gap ? "text-bpim-muted" : gap > 0 ? "text-bpim-danger" : "text-bpim-success")}>{!gap ? "-" : formatBpiGap(gap)}</span>
    </>
  );
  const className = cn(ROW_GRID, "w-full border-b border-bpim-border text-left", isTarget && "bg-bpim-primary-dim/30", isPrivate && "opacity-50");
  if (isPrivate || isSelf) {
    return (
      <div style={style} className={className}>
        {inner}
      </div>
    );
  }
  return (
    <button type="button" style={style} className={cn(className, "transition-colors hover:bg-bpim-overlay/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bpim-primary")} onClick={() => onOpen(userId)}>
      {inner}
    </button>
  );
}

/** 表示している相手の順位と、その前後が見える一覧 */
export function RankingPanel({ rankings, onOpen }: { rankings: ElementRankingEntry[]; onOpen: (userId: string) => void }) {
  const listRef = useRef<ListImperativeAPI>(null);
  const at = rankings.findIndex((r) => r.isTarget);
  const target = at >= 0 ? rankings[at] : null;

  useEffect(() => {
    if (at < 0) return;
    const timer = setTimeout(() => listRef.current?.scrollToRow({ align: "center", index: at }), 50);
    return () => clearTimeout(timer);
  }, [at]);

  return (
    <div className="flex flex-col gap-4">
      {target && (
        <div className="flex items-center justify-between rounded-xl bg-bpim-overlay/40 p-4">
          <span className="text-sm text-bpim-muted">{rankings.length}人中</span>
          <span className="flex flex-col items-end">
            <span className="text-xs text-bpim-muted">{target.isSelf ? "あなた" : `${target.userName}さん`}の順位</span>
            <span className="font-mono text-xl font-bold text-bpim-text">
              <span className="text-bpim-primary">{target.rank}</span>
              <span className="text-sm">位</span>
            </span>
          </span>
        </div>
      )}
      <div className="overflow-hidden rounded-md border border-bpim-border">
        <div className={cn(ROW_GRID, "border-b border-bpim-border bg-bpim-surface-2 py-2 text-xs font-bold text-bpim-muted")}>
          <span>#</span>
          <span>プレイヤー</span>
          <span className="text-right">eBPI</span>
          <span className="text-right">差</span>
        </div>
        <List listRef={listRef} rowCount={rankings.length} rowHeight={ROW_HEIGHT} rowComponent={RankingRow} rowProps={{ rankings, base: target?.totalBpi ?? null, onOpen }} style={{ height: "40svh" }} className="custom-scrollbar overscroll-contain" />
      </div>
    </div>
  );
}

interface RankingDialogViewProps {
  element: ElementId;
  /** ログインしていなければ、ライバルのタブを出さない */
  hasRivals: boolean;
  onClose: () => void;
  render: (scope: Scope) => ReactNode;
  children?: ReactNode;
}

function RankingDialogView({ element, hasRivals, onClose, render, children }: RankingDialogViewProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent placement="bottom-sheet" className="md:max-w-lg">
        <div className="flex flex-col gap-4 p-4">
          <DialogHeader className="pr-8">
            <DialogTitle className="font-bold">{ELEMENT_LABELS[element]}のランキング</DialogTitle>
            <DialogDescription className="sr-only">eBPIの順位</DialogDescription>
          </DialogHeader>
          {hasRivals ? (
            <Tabs defaultValue="rivals" className="flex flex-col gap-4">
              <AppTabsGroup visual="flat" tabs={[...TABS]} />
              {TABS.map(({ value }) => (
                <TabsContent key={value} value={value}>
                  {render(value)}
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            render("global")
          )}
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export default RankingDialogView;
