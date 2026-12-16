"use client";

import { LineChart, PencilIcon, XIcon } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

import type { SongCompareTarget } from "@/types/songs/compareTarget";
import type { SongDetailSubject } from "@/utils/songs/songDetailMode";
import type { SongWithScore } from "@/types/songs/score";
import SongHistoryPanel from "./History";
import RivalsRanking from "./Rivals";
import {
  AppTabsList,
  AppTabsTrigger,
} from "@/components/ui/complex/navigation/tabs/tabs";
import SongTab from "./Song";
import StatsTab from "./Stats";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={onOpenChange}
      title={
        <>
          {song.title}
          <Text fontFamily="mono" color="bpim-muted">
            [{song.difficulty.charAt(0)}]
          </Text>
        </>
      }
      size="xl"
      height="tall"
      padded={false}
      actions={
        edit.isEditing && (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={edit.onCancelEditing}
              disabled={edit.isSaving}
              aria-label={t("common.cancel")}
            >
              <Box as={XIcon} h={4} w={4} />
            </Button>
            <Button
              size="sm"
              onClick={edit.onSave}
              disabled={!edit.canSave || edit.isSaving}
            >
              {edit.isSaving ? <LoadingSpinner size="sm" /> : t("common.save")}
            </Button>
          </>
        )
      }
    >
      <Flex minH={0} direction="col" overflowY="auto" p={2}>
        <Grid mb={4} cols={3} gap={4} textAlign="center">
          <Flex direction="col" gap={1}>
            <Flex
              as="span"
              align="center"
              justify="center"
              gap={1}
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              EX Score
              {edit.canEdit && !edit.isEditing && (
                <Box
                  as="button"
                  type="button"
                  onClick={edit.onStartEditing}
                  color="bpim-muted"
                  _hover={{ color: "bpim-primary" }}
                  aria-label={t("songDetail.editExScore")}
                >
                  <Box as={PencilIcon} h={3} w={3} />
                </Box>
              )}
            </Flex>
            {edit.isEditing ? (
              <Box
                asChild
                h={8}
                fontFamily="mono"
                fontSize="lg"
                fontWeight="black"
              >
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
                />
              </Box>
            ) : (
              <Text
                fontFamily="mono"
                fontSize="lg"
                fontWeight="black"
                color="bpim-text"
                leading="none"
                cursor={edit.canEdit ? "pointer" : undefined}
                _hover={{ color: edit.canEdit ? "bpim-primary" : undefined }}
                onClick={edit.onStartEditing}
              >
                {displayEx}
              </Text>
            )}
            <Text
              mt={1}
              fontFamily="mono"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {((displayEx / maxScore) * 100).toFixed(2)}%
            </Text>
          </Flex>

          {fullSong ? (
            <Flex direction="col" gap={1} borderX borderColor="bpim-border">
              <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
                BPI
              </Text>
              <Text
                fontFamily="mono"
                fontSize="lg"
                fontWeight="black"
                leading="none"
                color={edit.isEditing ? "bpim-success" : "bpim-primary"}
              >
                {draftBpi != null ? draftBpi.toFixed(2) : "-"}
              </Text>
              <Text
                mt={1}
                fontSize="2xs"
                fontWeight="bold"
                color="bpim-primary/60"
              >
                {draftBpi != null
                  ? tFormat("songDetail.bpiToNext", {
                      next: bpiInfo.next,
                      diff: bpiInfo.diff,
                    })
                  : "-"}
              </Text>
            </Flex>
          ) : (
            <Flex direction="col" gap={1} borderX borderColor="bpim-border">
              <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
                Miss Count
              </Text>
              <Text
                fontFamily="mono"
                fontSize="lg"
                fontWeight="black"
                leading="none"
                color={
                  song.missCount === 0
                    ? "bpim-success"
                    : song.missCount !== null
                      ? "bpim-danger"
                      : "bpim-subtle"
                }
              >
                {song.missCount !== null ? song.missCount : "---"}
              </Text>
            </Flex>
          )}

          <Flex direction="col" gap={1}>
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
              DJ Rank
            </Text>
            <Text
              fontFamily="mono"
              fontSize="lg"
              fontWeight="black"
              color="yellow-500"
              leading="none"
            >
              {rankInfo.label === "MAX-"
                ? `MAX - ${maxScore - displayEx}`
                : `${rankInfo.label} + ${rankInfo.surplus}`}
            </Text>
            <Text
              mt={1}
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-danger/80"
            >
              {tFormat("songDetail.untilRank", {
                label: rankInfo.label === "MAX-" ? "MAX" : rankInfo.nextLabel,
              })}{" "}
              {rankInfo.shortage}
            </Text>
          </Flex>
        </Grid>

        <Box asChild w="full">
          <Tabs value={tab} onValueChange={onTabChange}>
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
              <Box asChild mt={0} outline="none">
                <TabsContent value="stats">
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
              </Box>
            )}

            <Box asChild mt={0} outline="none">
              <TabsContent value="history">
                <SongHistoryPanel
                  songId={song.songId}
                  maxScore={song.notes * 2}
                  notes={fullSong ? undefined : song.notes}
                  subjectUser={subjectUser}
                />
              </TabsContent>
            </Box>

            <Box asChild mt={0} outline="none">
              <TabsContent value="rivals">
                <RivalsRanking
                  song={song}
                  highlightUserId={subjectUser?.userId}
                  scoreOwnerId={scoreOwnerId}
                  compareTargets={rankingTargets}
                />
              </TabsContent>
            </Box>

            {tabs.some((t) => t.value === "song") && (
              <Box asChild mt={0} outline="none">
                <TabsContent value="song">
                  <SongTab
                    song={song}
                    version={version}
                    owner={predictionOwner}
                    exScore={displayEx || null}
                  />
                </TabsContent>
              </Box>
            )}
          </Tabs>
        </Box>
      </Flex>
    </ResponsiveSheet>
  );
};

export default SongDetailModalView;
