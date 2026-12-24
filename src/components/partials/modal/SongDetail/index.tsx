"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LineChart, LucideHistory, Music, Users } from "lucide-react";
import type { SongDetailSubject } from "@/utils/songs/songDetailMode";
import { hasBpiData } from "@/utils/songs/songDetailMode";
import { BpiCalculator } from "@/lib/bpi";
import { nextTargetOf } from "@/utils/songs/nextTarget";
import { useNextTarget } from "@/hooks/songs/useNextTarget";
import { SONG_TAB_LEVELS } from "@/constants/iidx/songElements";
import { getRankDetail } from "@/constants/iidx/rankBorders";
import { useUser } from "@/contexts/users/UserContext";
import { useManualScoreUpdate } from "@/hooks/scores/useManualScoreUpdate";
import { useSongCompareScores } from "@/hooks/scores/useSongCompareScores";
import type { SongCompareTarget } from "@/types/songs/compareTarget";
import { compareTargetColor } from "@/constants/theme/compareTargetColors";
import SongDetailModalView from "./ui";

interface SongDetailViewProps {
  song: SongDetailSubject | null;
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "stats" | "history" | "rivals" | "song";
  /** EXスコアの手動編集を有効にする場合、対象ユーザーIDとバージョンを渡す */
  userId?: string;
  version?: string;
  /**
   * song.songId がどちらの楽曲ドメイン由来かを示す。bpi（songs/songDef, ☆11/12）か allSongs（全難易度, ☆1-12）を渡す。
   * 両ドメインで songId の値が異なるため、手動編集を有効にするにはこの指定が必須。
   */
  songDomain?: "bpi" | "allSongs";
  /** 手動保存が成功した際に呼ばれる（呼び出し元でのデータ再取得等に使う） */
  onSaved?: () => void;
  /** 他ユーザー(ライバルページ・ユーザーページ)から開いた場合の表示対象。History・Statistics・Rivalsタブで自分と並べて扱う */
  subjectUser?: { userId: string; userName: string };
  /** song のスコアの持ち主。ログインユーザー以外のスコアを表示している場合に指定する（未指定は自分） */
  scoreOwnerId?: string;
  /** /analytics 等の複数比較対象。グラフに別色のバー、Rivalsタブにラベル付きの行として差し込む */
  compareTargets?: Omit<SongCompareTarget, "color">[];
}

const SongDetailView = ({
  song,
  isOpen,
  onClose,
  defaultTab,
  userId,
  version,
  songDomain,
  onSaved,
  subjectUser,
  scoreOwnerId,
  compareTargets,
}: SongDetailViewProps) => {
  // 全難易度スコア(BPI未計算)にはStatisticsタブを表示しない
  const fullSong = song && hasBpiData(song) ? song : null;
  const [tab, setTab] = useState<string>(
    defaultTab || (fullSong ? "stats" : "history"),
  );
  const tabs = fullSong
    ? [
        { value: "stats", label: "Statistics", icon: LineChart },
        { value: "history", label: "History", icon: LucideHistory },
        { value: "rivals", label: "Rivals", icon: Users },
        // 傾向の解析は BPI 対象曲だけに出す（全曲のモーダルは songId の体系が違う）
        ...(SONG_TAB_LEVELS.includes(Number(fullSong.difficultyLevel))
          ? [{ value: "song", label: "Song", icon: Music }]
          : []),
      ]
    : [
        { value: "history", label: "History", icon: LucideHistory },
        { value: "rivals", label: "Rivals", icon: Users },
      ];

  const { fbUser } = useUser();
  const { save, isSaving } = useManualScoreUpdate(userId ?? "");
  const [isEditing, setIsEditing] = useState(false);
  const [draftExScore, setDraftExScore] = useState<number | null>(null);
  // 保存成功後の表示用に、保存直後の値をこのモーダル内に保持する。song prop は再オープンまで更新されないため。
  const [savedOverride, setSavedOverride] = useState<{
    exScore: number;
    bpi: number | null;
  } | null>(null);

  // 別の曲に切り替わったら編集状態・保存済みオーバーライドをリセットする
  const [lastSongId, setLastSongId] = useState(song?.songId);
  if (song?.songId !== lastSongId) {
    setLastSongId(song?.songId);
    setIsEditing(false);
    setDraftExScore(null);
    setSavedOverride(null);
  }

  // 手動編集は、呼び出し元が songDomain を指定し、かつ自分のプロフィールを見ている場合のみ許可する（fullSong は問わない）。
  const canEdit =
    !!userId && !!version && !!songDomain && fbUser?.uid === userId;

  const compare = useSongCompareScores(
    song,
    subjectUser?.userId,
    scoreOwnerId,
    version,
  );

  // ユーザーページ系は相手1人、/analytics系は複数対象。どちらも同じ形に揃えてグラフ・ランキングへ渡す
  const resolvedTargets = useMemo<SongCompareTarget[]>(() => {
    if (compareTargets) {
      return compareTargets.map((tg, i) => ({
        ...tg,
        color: compareTargetColor(i),
      }));
    }
    if (subjectUser && compare) {
      return [
        {
          label: "RIVAL",
          name: subjectUser.userName,
          exScore: compare.subjectEx,
          color: compareTargetColor(0),
        },
      ];
    }
    return [];
  }, [compareTargets, subjectUser, compare]);

  const maxScore = song ? song.notes * 2 : 0;
  const currentEx = savedOverride?.exScore ?? (song ? song.exScore || 0 : 0);
  const displayEx =
    isEditing && draftExScore != null ? draftExScore : currentEx;

  const rankInfo = useMemo(
    () => getRankDetail(displayEx, maxScore),
    [displayEx, maxScore],
  );

  const draftBpi = useMemo(() => {
    if (isEditing && fullSong && draftExScore != null) {
      return BpiCalculator.calc(draftExScore, fullSong);
    }
    return savedOverride?.bpi ?? fullSong?.bpi ?? null;
  }, [fullSong, isEditing, draftExScore, savedOverride]);

  // 編集中・保存直後のスコアをStatisticsタブのチャートにも反映する
  const displaySong = useMemo(() => {
    if (!fullSong) return null;
    if (isEditing && draftExScore != null) {
      return { ...fullSong, exScore: draftExScore, bpi: draftBpi };
    }
    if (savedOverride) {
      return {
        ...fullSong,
        exScore: savedOverride.exScore,
        bpi: savedOverride.bpi,
      };
    }
    return fullSong;
  }, [fullSong, isEditing, draftExScore, draftBpi, savedOverride]);

  // BPI の欄と DJ RANK の欄は、設定で決めた目標がその欄のものなら使う。超えたあとは次の刻みを出す
  const setting = useNextTarget(fullSong ? "bpi" : "all");
  const targets = useMemo(() => {
    if (!song) return { bpi: null, rank: null };
    const at = (mode: typeof setting.mode) =>
      nextTargetOf(displayEx, draftBpi, fullSong ?? song, { ...setting, mode });
    const custom = at(setting.mode);
    const isAhead = custom.shortage > 0;
    return {
      bpi:
        fullSong && draftBpi != null
          ? setting.mode === "customBpi" && isAhead
            ? custom
            : at("bpi")
          : null,
      rank: setting.mode === "customRate" && isAhead ? custom : at("rank"),
    };
  }, [song, fullSong, setting, displayEx, draftBpi]);

  const startEditing = () => {
    if (!canEdit) return;
    setDraftExScore(currentEx);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setDraftExScore(null);
  };

  const canSave =
    isEditing &&
    draftExScore != null &&
    draftExScore > currentEx &&
    draftExScore <= maxScore;

  // 保存中に対象(曲・ユーザー・バージョン等)が切り替わった場合、非同期結果を
  // 誤って現在表示中の対象へ適用しないようにするための最新値の参照
  const targetRef = useRef({
    userId,
    version,
    songDomain,
    songId: song?.songId,
  });
  useEffect(() => {
    targetRef.current = { userId, version, songDomain, songId: song?.songId };
  });

  const handleSave = async () => {
    if (!canSave || !song || !version || !songDomain || draftExScore == null)
      return;
    const requestedTarget = targetRef.current;
    const result = await save({
      songId: song.songId,
      songDomain,
      version,
      exScore: draftExScore,
    });
    if (
      requestedTarget.userId !== targetRef.current.userId ||
      requestedTarget.version !== targetRef.current.version ||
      requestedTarget.songDomain !== targetRef.current.songDomain ||
      requestedTarget.songId !== targetRef.current.songId
    ) {
      return;
    }
    if (result) {
      setSavedOverride({ exScore: result.exScore, bpi: result.bpi });
      setIsEditing(false);
      setDraftExScore(null);
      onSaved?.();
    }
  };

  if (!song) return null;

  const ownerId = scoreOwnerId ?? fbUser?.uid;

  return (
    <SongDetailModalView
      song={song}
      fullSong={fullSong}
      displaySong={displaySong}
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          cancelEditing();
          onClose();
        }
      }}
      tab={tabs.some((t) => t.value === tab) ? tab : tabs[0].value}
      onTabChange={setTab}
      tabs={tabs}
      version={version}
      subjectUser={subjectUser}
      compare={compare}
      compareTargets={resolvedTargets}
      rankingTargets={compareTargets ? resolvedTargets : undefined}
      scoreOwnerId={scoreOwnerId}
      predictionOwner={
        ownerId
          ? {
              userId: ownerId,
              userName:
                subjectUser?.userId === ownerId
                  ? subjectUser.userName
                  : undefined,
            }
          : undefined
      }
      edit={{
        canEdit,
        isEditing,
        draftExScore,
        onDraftExScoreChange: setDraftExScore,
        isSaving,
        canSave,
        onStartEditing: startEditing,
        onCancelEditing: cancelEditing,
        onSave: handleSave,
      }}
      display={{ maxScore, displayEx, rankInfo, draftBpi, targets }}
    />
  );
};

export default SongDetailView;
