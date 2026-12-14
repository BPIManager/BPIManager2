import { useEffect, useRef, type ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { Lock } from "lucide-react";
import {
  List,
  type ListImperativeAPI,
  type RowComponentProps,
} from "react-window";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AppTabsGroup } from "@/components/ui/complex/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { ElementRankingEntry } from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

const ROW_HEIGHT = 48;
const ROW_GRID = "grid-cols-[2.5rem_minmax(0,1fr)_4rem_4rem]";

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

function RankingRow({
  index,
  style,
  rankings,
  base,
  onOpen,
}: RowComponentProps<RowProps>) {
  const { rank, userId, userName, profileImage, totalBpi, isSelf, isTarget } =
    rankings[index];
  const isPrivate = userName === "-";
  const gap = base === null ? null : totalBpi - base;
  const inner = (
    <>
      <Text
        as="span"
        variant="inherit"
        family="mono"
        size="xs"
        weight="bold"
        color={rank <= 3 ? "yellow-500" : "muted"}
      >
        #{rank}
      </Text>
      <Inline asChild gap="md" minWidth="0" align="center">
        <span>
          {isPrivate ? (
            <Inline asChild gap="none" noShrink align="center" justify="center">
              <Text
                variant="inherit"
                as="span"
                width="6"
                className="h-6 rounded-full border border-bpim-border bg-bpim-surface-2/60"
              >
                <Lock className="h-3 w-3 text-bpim-muted" aria-hidden />
              </Text>
            </Inline>
          ) : (
            <Avatar className="h-6 w-6 shrink-0 border border-bpim-border">
              <AvatarImage src={profileImage ?? ""} />
              <AvatarFallback className="text-[9px]">
                {userName.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
          )}
          <Stack asChild gap="none" minWidth="0">
            <span>
              <Text variant="strong-small" truncate>
                {isPrivate ? "非公開ユーザー" : userName}
              </Text>
              {isSelf && (
                <Text
                  variant="inherit"
                  size="10px"
                  weight="bold"
                  color="primary"
                  leading="none"
                >
                  あなた
                </Text>
              )}
            </span>
          </Stack>
        </span>
      </Inline>
      <Text variant="strong-small" align="right" family="mono">
        {totalBpi.toFixed(2)}
      </Text>
      <Text
        as="span"
        variant="inherit"
        align="right"
        family="mono"
        size="xs"
        weight="bold"
        color={!gap ? "muted" : gap > 0 ? "danger" : "success"}
      >
        {!gap ? "-" : formatBpiGap(gap)}
      </Text>
    </>
  );
  const className = cn(
    ROW_GRID,
    "",
    isTarget && "bg-bpim-primary-dim/30",
    isPrivate && "",
  );
  if (isPrivate || isSelf) {
    return (
      <div style={style} className={className}>
        {inner}
      </div>
    );
  }
  return (
    <Button
      type="button"
      style={style}
      className={cn(className, "focus-visible:-outline-offset-2")}
      display={"grid"}
      align={"center"}
      gap={"md"}
      paddingX={"lg"}
      fullWidth={true}
      borderSide={"bottom"}
      borderColor={"default"}
      textAlign={"left"}
      opacity={isPrivate ? 50 : undefined}
      transition={"colors"}
      hoverBackground={"overlay-muted"}
      focusOutline={"primary"}
      onClick={() => onOpen(userId)}
    >
      {inner}
    </Button>
  );
}

/** 表示している相手の順位と、その前後が見える一覧 */
export function RankingPanel({
  rankings,
  onOpen,
}: {
  rankings: ElementRankingEntry[];
  onOpen: (userId: string) => void;
}) {
  const listRef = useRef<ListImperativeAPI>(null);
  const at = rankings.findIndex((r) => r.isTarget);
  const target = at >= 0 ? rankings[at] : null;

  useEffect(() => {
    if (at < 0) return;
    const timer = setTimeout(
      () => listRef.current?.scrollToRow({ align: "center", index: at }),
      50,
    );
    return () => clearTimeout(timer);
  }, [at]);

  return (
    <Stack gap="xl">
      {target && (
        <Inline
          background="overlay-soft"
          gap="none"
          align="center"
          justify="between"
          radius="card"
          padding="xl"
        >
          <Text variant="muted">{rankings.length}人中</Text>
          <Stack asChild gap="none" align="end">
            <span>
              <Text variant="supporting">
                {target.isSelf ? "あなた" : `${target.userName}さん`}の順位
              </Text>
              <Text
                variant="inherit"
                size="xl"
                weight="bold"
                color="text"
                family="mono"
              >
                <Text variant="inherit" color="primary">
                  {target.rank}
                </Text>
                <Text variant="inherit" size="sm">
                  位
                </Text>
              </Text>
            </span>
          </Stack>
        </Inline>
      )}
      <div className="overflow-hidden rounded-md border border-bpim-border">
        <div
          className={cn(
            ROW_GRID,
            "border-b border-bpim-border bg-bpim-surface-2 py-2 text-xs font-bold text-bpim-muted",
          )}
        >
          <span>#</span>
          <span>プレイヤー</span>
          <Text variant="inherit" align="right">
            eBPI
          </Text>
          <Text variant="inherit" align="right">
            差
          </Text>
        </div>
        <List
          listRef={listRef}
          rowCount={rankings.length}
          rowHeight={ROW_HEIGHT}
          rowComponent={RankingRow}
          rowProps={{ rankings, base: target?.totalBpi ?? null, onOpen }}
          style={{ height: "40svh" }}
          className="custom-scrollbar overscroll-contain"
        />
      </div>
    </Stack>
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

function RankingDialogView({
  element,
  hasRivals,
  onClose,
  render,
  children,
}: RankingDialogViewProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent placement="bottom-sheet" className="md:max-w-lg">
        <Stack gap="xl" padding="xl">
          <DialogHeader className="pr-8">
            <DialogTitle className="font-bold">
              {ELEMENT_LABELS[element]}のランキング
            </DialogTitle>
            <DialogDescription className="sr-only">
              eBPIの順位
            </DialogDescription>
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
        </Stack>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export default RankingDialogView;
