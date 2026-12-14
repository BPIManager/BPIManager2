"use client";

import { LineChart, PencilIcon, XIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { cn } from "@/lib/utils";

import type { SongCompareTarget } from "@/types/songs/compareTarget";
import type { SongDetailSubject } from "@/utils/songs/songDetailMode";
import type { SongWithScore } from "@/types/songs/score";
import SongHistoryPanel from "./History";
import RivalsRanking from "./Rivals";
import { AppTabsList, AppTabsTrigger } from "@/components/ui/complex/tabs";
import SongTab from "./Song";
import StatsTab from "./Stats";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

interface RankInfo {
  label: string;
  surplus: number;
  nextLabel: string;
  shortage: number;
}

interface TabItem {
  value: string;
  label: string;
  icon: typeof LineChart;
}

interface SongDetailModalViewProps {
  song: SongDetailSubject;
  fullSong: SongWithScore | null;
  displaySong: SongWithScore | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  tab: string;
  onTabChange: (tab: string) => void;
  tabs: TabItem[];
  version?: string;
  subjectUser?: { userId: string; userName: string };
  /** 自分/相手それぞれのEXスコア。subjectUser指定時のみ値を持つ */
  compare: { myEx: number | null; subjectEx: number | null } | null;
  scoreOwnerId?: string;
  /** Song タブで予想スコアを出す人 */
  predictionOwner?: { userId: string; userName?: string };
  /** グラフに出す比較対象（空なら比較なし） */
  compareTargets: SongCompareTarget[];
  /** Rivalsタブのランキングへ差し込む比較対象 */
  rankingTargets?: SongCompareTarget[];
  edit: {
    canEdit: boolean;
    isEditing: boolean;
    draftExScore: number | null;
    onDraftExScoreChange: (value: number | null) => void;
    isSaving: boolean;
    canSave: boolean;
    onStartEditing: () => void;
    onCancelEditing: () => void;
    onSave: () => void;
  };
  display: {
    maxScore: number;
    displayEx: number;
    rankInfo: RankInfo;
    draftBpi: number | null;
    bpiInfo: { next: number | string; diff: number };
  };
}

const SongDetailModalView = ({
  song,
  fullSong,
  displaySong,
  isOpen,
  onOpenChange,
  tab,
  onTabChange,
  tabs,
  version,
  subjectUser,
  compare,
  scoreOwnerId,
  predictionOwner,
  compareTargets,
  rankingTargets,
  edit,
  display,
}: SongDetailModalViewProps) => {
  const { t, tFormat } = useTranslation();
  const { maxScore, displayEx, rankInfo, draftBpi, bpiInfo } = display;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        placement="bottom-sheet"
        disableScrollWrapper
        className="flex flex-col p-0 overflow-hidden"
      >
        <DialogHeader className="border-b p-4 flex flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-lg font-black tracking-tight">
            {song.title}
            <Text
              variant="inherit"
              color="muted"
              family="mono"
              marginStart="md"
            >
              [{song.difficulty.charAt(0)}]
            </Text>
          </DialogTitle>
          {edit.isEditing && (
            <Inline gap="md" align="center">
              <Button
                variant="ghost"
                size="sm"
                foreground="muted"
                hoverForeground="text"
                height="8"
                paddingX="md"
                onClick={edit.onCancelEditing}
                disabled={edit.isSaving}
              >
                <XIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="primary"
                size="md"
                paddingX="xl"
                onClick={edit.onSave}
                disabled={!edit.canSave || edit.isSaving}
                weight="bold"
              >
                {edit.isSaving ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  t("common.save")
                )}
              </Button>
            </Inline>
          )}
        </DialogHeader>

        <Stack
          scrollbar="custom"
          gap="none"
          minHeight="0"
          scrollable
          padding="md"
        >
          <Grid gap="xl" columns={3} textAlign="center" marginBottom="xl">
            <Stack gap="xs">
              <Inline asChild align="center" justify="center" gap="xs">
                <Text variant="eyebrow">
                  EX Score
                  {edit.canEdit && !edit.isEditing && (
                    <Button
                      type="button"
                      onClick={edit.onStartEditing}
                      foreground="muted"
                      hoverForeground="primary"
                      aria-label={t("songDetail.editExScore")}
                    >
                      <PencilIcon className="h-3 w-3" />
                    </Button>
                  )}
                </Text>
              </Inline>
              {edit.isEditing ? (
                <Input
                  type="number"
                  autoFocus
                  min={0}
                  max={maxScore}
                  value={edit.draftExScore ?? ""}
                  onChange={(e) =>
                    edit.onDraftExScoreChange(
                      e.target.value
                        ? Math.min(
                            maxScore,
                            Math.max(0, Number(e.target.value)),
                          )
                        : null,
                    )
                  }
                  className="h-8 font-mono text-lg font-black"
                />
              ) : (
                <Text
                  variant="inherit"
                  as="span"
                  className={cn(
                    "font-mono text-lg font-black text-bpim-text leading-none",
                    edit.canEdit && "cursor-pointer hover:text-bpim-primary",
                  )}
                  onClick={edit.onStartEditing}
                >
                  {displayEx}
                </Text>
              )}
              <Text
                variant="inherit"
                size="10px"
                weight="bold"
                color="muted"
                family="mono"
                marginTop="xs"
              >
                {((displayEx / maxScore) * 100).toFixed(2)}%
              </Text>
            </Stack>

            {fullSong ? (
              <Stack borderSide="x" gap="xs" border="default">
                <Text variant="eyebrow">BPI</Text>
                <Text
                  variant="inherit"
                  as="span"
                  className={cn(
                    "font-mono text-lg font-black leading-none",
                    edit.isEditing ? "text-bpim-success" : "text-bpim-primary",
                  )}
                >
                  {draftBpi != null ? draftBpi.toFixed(2) : "-"}
                </Text>
                <Text
                  as="span"
                  variant="inherit"
                  marginTop="xs"
                  size="10px"
                  weight="bold"
                  color="primary-muted"
                >
                  {draftBpi != null
                    ? tFormat("songDetail.bpiToNext", {
                        next: bpiInfo.next,
                        diff: bpiInfo.diff,
                      })
                    : "-"}
                </Text>
              </Stack>
            ) : (
              <Stack borderSide="x" gap="xs" border="default">
                <Text variant="eyebrow">Miss Count</Text>
                <Text
                  variant="inherit"
                  as="span"
                  className={cn(
                    "font-mono text-lg font-black leading-none",
                    song.missCount === 0
                      ? "text-bpim-success"
                      : song.missCount !== null
                        ? "text-bpim-danger"
                        : "text-bpim-subtle",
                  )}
                >
                  {song.missCount !== null ? song.missCount : "---"}
                </Text>
              </Stack>
            )}

            <Stack gap="xs">
              <Text variant="eyebrow">DJ Rank</Text>
              <Text
                as="span"
                variant="inherit"
                family="mono"
                size="lg"
                weight="black"
                color="yellow-500"
                leading="none"
              >
                {rankInfo.label === "MAX-"
                  ? `MAX - ${maxScore - displayEx}`
                  : `${rankInfo.label} + ${rankInfo.surplus}`}
              </Text>
              <Text
                as="span"
                variant="inherit"
                marginTop="xs"
                size="10px"
                weight="bold"
                color="danger-soft"
              >
                {tFormat("songDetail.untilRank", {
                  label: rankInfo.label === "MAX-" ? "MAX" : rankInfo.nextLabel,
                })}{" "}
                {rankInfo.shortage}
              </Text>
            </Stack>
          </Grid>

          <Tabs value={tab} onValueChange={onTabChange} className="w-full">
            <AppTabsList visual="card" cols={tabs.length}>
              {tabs.map((t) => (
                <AppTabsTrigger
                  key={t.value}
                  value={t.value}
                  visual="card"
                  icon={t.icon}
                  iconOnly
                >
                  {t.label}
                </AppTabsTrigger>
              ))}
            </AppTabsList>

            {displaySong && (
              <TabsContent value="stats" className="mt-0 outline-none">
                <StatsTab
                  song={displaySong}
                  compare={
                    compareTargets.length > 0
                      ? {
                          myEx: compare ? compare.myEx : song.exScore,
                          targets: compareTargets,
                        }
                      : undefined
                  }
                />
              </TabsContent>
            )}

            <TabsContent value="history" className="mt-0 outline-none">
              <SongHistoryPanel
                songId={song.songId}
                maxScore={song.notes * 2}
                notes={fullSong ? undefined : song.notes}
                subjectUser={subjectUser}
              />
            </TabsContent>

            <TabsContent value="rivals" className="mt-0 outline-none">
              <RivalsRanking
                song={song}
                highlightUserId={subjectUser?.userId}
                scoreOwnerId={scoreOwnerId}
                compareTargets={rankingTargets}
              />
            </TabsContent>

            {tabs.some((t) => t.value === "song") && (
              <TabsContent value="song" className="mt-0 outline-none">
                <SongTab
                  song={song}
                  version={version}
                  owner={predictionOwner}
                  exScore={displayEx || null}
                />
              </TabsContent>
            )}
          </Tabs>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default SongDetailModalView;
