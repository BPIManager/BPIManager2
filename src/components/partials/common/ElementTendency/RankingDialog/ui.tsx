import { useEffect, useRef, type ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import {
  List,
  type ListImperativeAPI,
  type RowComponentProps,
} from "react-window";
import UserAvatar from "@/components/ui/complex/user/user-avatar/user-avatar";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import type { ElementRankingEntry } from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";

const ROW_HEIGHT = 48;
const ROW_TEMPLATE = "2.5rem minmax(0,1fr) 4rem 4rem";

const SCOPES = ["rivals", "global"] as const;

type Scope = (typeof SCOPES)[number];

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
  const { t } = useTranslation();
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
        <UserAvatar
          name={userName}
          src={profileImage}
          size={6}
          locked={isPrivate}
        />
        <Flex as="span" minW={0} direction="col">
          <Text truncate textStyle="bodyStrong" tone="default">
            {isPrivate ? t("tendency.ranking.private") : userName}
          </Text>
          {isSelf && (
            <Text textStyle="label" tone="primary">
              {t("tendency.ranking.you")}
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
  const row = {
    variant: "divided",
    shape: "square",
    display: "grid",
    template: ROW_TEMPLATE,
    align: "center",
    gap: 2,
    padX: "md",
    w: "full",
    textAlign: "left",
    tint: isTarget ? "self" : undefined,
    dim: isPrivate ? "medium" : undefined,
    style,
  } as const;
  if (isPrivate || isSelf) return <Surface {...row}>{inner}</Surface>;
  return (
    <Surface
      {...row}
      interactive
      as="button"
      type="button"
      onClick={() => onOpen(userId)}
    >
      {inner}
    </Surface>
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
  const { t, tFormat } = useTranslation();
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
        <Surface
          display="flex"
          variant="tint"
          padding="lg"
          align="center"
          justify="between"
        >
          <Text textStyle="lead" tone="muted">
            {tFormat("tendency.ranking.outOf", { n: rankings.length })}
          </Text>
          <Flex as="span" direction="col" align="end">
            <Text textStyle="body" tone="muted">
              {target.isSelf
                ? t("tendency.ranking.rankOfSelf")
                : tFormat("tendency.ranking.rankOfUser", {
                    name: target.userName,
                  })}
            </Text>
            <Text textStyle="display" numeric tone="default">
              <Text tone="primary">{target.rank}</Text>
              <Text textStyle="lead">{t("tendency.ranking.rankUnit")}</Text>
            </Text>
          </Flex>
        </Surface>
      )}
      <Surface variant="outline" overflow="hidden">
        <Surface
          variant="listHeader"
          padY="sm"
          textStyle="bodyStrong"
          tone="muted"
          display="grid"
          template={ROW_TEMPLATE}
          align="center"
          gap={2}
          padX="md"
        >
          <span>#</span>
          <span>{t("tendency.ranking.player")}</span>
          <Text textAlign="right">eBPI</Text>
          <Text textAlign="right">{t("tendency.detail.diff")}</Text>
        </Surface>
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
      </Surface>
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
  const { t, tFormat } = useTranslation();
  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={tFormat("tendency.ranking.title", {
        element: ELEMENT_LABELS[element],
      })}
      description={t("tendency.ranking.desc")}
      size="lg"
    >
      {hasRivals ? (
        <Flex asChild direction="col" gap={4}>
          <Tabs defaultValue="rivals">
            <AppTabsGroup
              visual="flat"
              tabs={SCOPES.map((value) => ({
                value,
                label: t(`tendency.ranking.tab.${value}`),
              }))}
            />
            {SCOPES.map((value) => (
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
