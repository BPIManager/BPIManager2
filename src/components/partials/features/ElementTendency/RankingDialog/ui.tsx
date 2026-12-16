import { useEffect, useRef, type ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { Lock } from "lucide-react";
import {
  List,
  type ListImperativeAPI,
  type RowComponentProps,
} from "react-window";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { ElementRankingEntry } from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const ROW_HEIGHT = 48;
const ROW_GRID =
  "grid grid-cols-[2.5rem_minmax(0,1fr)_4rem_4rem] items-center gap-2 px-3";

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
        textStyle="bodyStrong"
        numeric
        tone={rank <= 3 ? "warning" : "muted"}
      >
        #{rank}
      </Text>
      <Flex as="span" minW={0} align="center" gap={2}>
        {isPrivate ? (
          <Flex
            as="span"
            h={6}
            w={6}
            shrink={0}
            align="center"
            justify="center"
            rounded="full"
            border
            borderColor="bpim-border"
            bg="bpim-surface-2/60"
          >
            <Box as={Lock} h={3} w={3} tone="muted" aria-hidden />
          </Flex>
        ) : (
          <Box asChild h={6} w={6} shrink={0} border borderColor="bpim-border">
            <Avatar>
              <AvatarImage src={profileImage ?? ""} />
              <Box asChild textStyle="caption">
                <AvatarFallback>{userName.slice(0, 2)}</AvatarFallback>
              </Box>
            </Avatar>
          </Box>
        )}
        <Flex as="span" minW={0} direction="col">
          <Text truncate textStyle="bodyStrong" tone="default">
            {isPrivate ? "非公開ユーザー" : userName}
          </Text>
          {isSelf && (
            <Text textStyle="label" tone="primary">
              あなた
            </Text>
          )}
        </Flex>
      </Flex>
      <Text textAlign="right" textStyle="bodyStrong" numeric tone="default">
        {totalBpi.toFixed(2)}
      </Text>
      <Text
        textAlign="right"
        textStyle="bodyStrong"
        numeric
        tone={!gap ? "muted" : gap > 0 ? "danger" : "success"}
      >
        {!gap ? "-" : formatBpiGap(gap)}
      </Text>
    </>
  );
  const className = cn(
    ROW_GRID,
    "w-full border-b border-bpim-border text-left",
    isTarget && "bg-bpim-primary-dim/30",
    isPrivate && "opacity-50",
  );
  if (isPrivate || isSelf) {
    return (
      <div style={style} className={className}>
        {inner}
      </div>
    );
  }
  return (
    <Box
      as="button"
      type="button"
      style={style}
      transition="colors"
      _hover={{ bg: "bpim-overlay/50" }}
      _focusVisible={{
        outline: 2,
        outlineOffset: -2,
        outlineColor: "bpim-primary",
      }}
      className={className}
      onClick={() => onOpen(userId)}
    >
      {inner}
    </Box>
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
    <Flex direction="col" gap={4}>
      {target && (
        <Flex
          align="center"
          justify="between"
          rounded="xl"
          bg="bpim-overlay/40"
          p={4}
        >
          <Text textStyle="lead" tone="muted">
            {rankings.length}人中
          </Text>
          <Flex as="span" direction="col" align="end">
            <Text textStyle="body" tone="muted">
              {target.isSelf ? "あなた" : `${target.userName}さん`}の順位
            </Text>
            <Text textStyle="display" numeric tone="default">
              <Text tone="primary">{target.rank}</Text>
              <Text textStyle="lead">位</Text>
            </Text>
          </Flex>
        </Flex>
      )}
      <Box overflow="hidden" rounded="md" border borderColor="bpim-border">
        <Box
          borderB
          borderColor="bpim-border"
          bg="bpim-surface-2"
          py={2}
          textStyle="bodyStrong"
          tone="muted"
          className={ROW_GRID}
        >
          <span>#</span>
          <span>プレイヤー</span>
          <Text textAlign="right">eBPI</Text>
          <Text textAlign="right">差</Text>
        </Box>
        <Box asChild overscroll="contain">
          <List
            listRef={listRef}
            rowCount={rankings.length}
            rowHeight={ROW_HEIGHT}
            rowComponent={RankingRow}
            rowProps={{ rankings, base: target?.totalBpi ?? null, onOpen }}
            style={{ height: "40svh" }}
          />
        </Box>
      </Box>
    </Flex>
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
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={`${ELEMENT_LABELS[element]}のランキング`}
      description="eBPIの順位"
      size="lg"
    >
      {hasRivals ? (
        <Flex asChild direction="col" gap={4}>
          <Tabs defaultValue="rivals">
            <AppTabsGroup visual="flat" tabs={[...TABS]} />
            {TABS.map(({ value }) => (
              <TabsContent key={value} value={value}>
                {render(value)}
              </TabsContent>
            ))}
          </Tabs>
        </Flex>
      ) : (
        render("global")
      )}
      {children}
    </ResponsiveSheet>
  );
}

export default RankingDialogView;
