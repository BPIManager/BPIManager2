import {
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
  type RefObject,
} from "react";
import { toast } from "sonner";
import { BpiCalculator } from "@/lib/bpi";
import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useBatchRadarGrowth } from "@/hooks/batches/useBatchRadarGrowth";
import { useShareCard } from "@/hooks/share/useShareCard";
import { useShareResult } from "@/hooks/share/useShare";
import {
  setShareSettings,
  useShareSettings,
} from "@/hooks/share/useShareSettings";
import { saveImage, shareImage } from "@/hooks/share/shareImage";
import { bestSongIndex, toShareCardSong } from "@/utils/share/shareCardInput";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import type { ScreenTarget, ShareCardInput } from "@/types/share/card";
import ShareResultModalUI from "./ui";

interface ShareResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  songs: BatchDetailItem[];
  /** 更新した日・週・月の表示 */
  period: string;
  totalBpi: { current: number; prev: number | null };
  /** レーダーの伸びを取得する対象 */
  radarTarget: {
    userId?: string;
    version?: string;
    periodKey?: string;
    type: "batch" | "day" | "week" | "month";
    groupedBy: string;
  };
  /** 「画面の画像」で写す要素。写す前に、その要素のあるタブへ切り替えてもらう */
  screen: Record<ScreenTarget, RefObject<HTMLElement | null>> & {
    onTargetChange: (target: ScreenTarget) => void;
  };
}

const ShareResultModal = ({
  isOpen,
  onClose,
  songs,
  period,
  totalBpi,
  radarTarget,
  screen,
}: ShareResultModalProps) => {
  const { t, tFormat } = useTranslation();
  const { user } = useUser();
  const { share: shareScreen, isSharing: isCapturing } = useShareResult();
  const { tab, order, showRadar, showName, target, ...saved } =
    useShareSettings();
  // 縦長（20曲）を使えるのはレーダーなしのまとめだけ。ほかでは縦長で描き、選択は残す
  const canUseLong = tab === "day" && !showRadar;
  const shape = saved.shape === "long" && !canUseLong ? "tall" : saved.shape;
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [isSharingCard, setIsSharingCard] = useState(false);

  // 前回「画面の画像」を選んでいたら、開いた時点で写すタブへ切り替えてもらう
  const syncScreenTab = useEffectEvent(() => {
    if (tab === "screen") screen.onTargetChange(target);
  });
  useEffect(() => {
    if (isOpen) syncScreenTab();
  }, [isOpen]);

  const { data: radar } = useBatchRadarGrowth(
    isOpen && showRadar ? radarTarget.userId : undefined,
    radarTarget.version,
    radarTarget.periodKey,
    radarTarget.type,
    radarTarget.groupedBy,
  );

  const cardSongs = useMemo(() => songs.map(toShareCardSong), [songs]);
  const songIndex =
    pickedIndex !== null && pickedIndex < cardSongs.length
      ? pickedIndex
      : bestSongIndex(cardSongs);
  const bpiDiff =
    totalBpi.prev === null ? null : totalBpi.current - totalBpi.prev;
  const newCount = cardSongs.filter((s) => s.prevBpi === null).length;

  const input: ShareCardInput = {
    period,
    userName: showName ? (user?.userName ?? null) : null,
    totalBpi: totalBpi.current,
    prevTotalBpi: totalBpi.prev,
    rank: BpiCalculator.estimateRank(totalBpi.current),
    prevRank:
      totalBpi.prev === null ? null : BpiCalculator.estimateRank(totalBpi.prev),
    songs: cardSongs,
    order,
    songIndex,
    radar: (showRadar && radar?.categories) || null,
    labels: {
      totalBpi: t("logs.totalBpi.cardLabel"),
      rank: t("logs.estimatedRank.label"),
      rankUnit: t("logs.rank.rankUnit"),
      current: t("share.card.current"),
      best: t("share.card.best"),
      prev: t("share.card.prev"),
      songs: t(`share.order.${order}`),
      radar: t("share.card.radar"),
      updated: tFormat(
        newCount > 0 ? "share.card.updatedWithNew" : "share.card.updated",
        { count: cardSongs.length, new: newCount },
      ),
      newRecord: t("share.card.new"),
      exScore: t("share.card.exScore"),
      songBpi: t("share.card.songBpi"),
    },
  };
  const isCard = tab !== "screen";
  const card = useShareCard(
    isOpen && isCard && cardSongs.length > 0 ? input : null,
    tab === "song" ? "song" : "day",
    shape,
  );

  const buildText = () => {
    const signed = (n: number, digits: number) =>
      `${n >= 0 ? "+" : ""}${n.toFixed(digits)}`;
    const footer = `#BPIM2 #IIDX\n${window.location.href}`;
    if (tab === "song") {
      const song = cardSongs[songIndex];
      const exDiff =
        song.exDiff === null ? t("share.card.new") : signed(song.exDiff, 0);
      return `${song.title}\n${t("share.card.exScore")} ${song.exScore} (${exDiff})\n${t("share.card.songBpi")} ${song.bpi.toFixed(2)}\n${footer}`;
    }
    const rank = BpiCalculator.estimateRank(totalBpi.current);
    const diff = bpiDiff === null ? "" : ` (${signed(bpiDiff, 2)})`;
    return `${t("share.tweet.header")}\n${t("share.tweet.updateCount")}${songs.length}${t("share.tweet.countUnit")}\n\n${t("share.tweet.totalBpi")} ${totalBpi.current.toFixed(2)}${diff}\n${t("share.tweet.estimatedRank")} ${rank.toLocaleString()}${t("share.tweet.rankUnit")} ${footer}`;
  };

  const handleShare = async () => {
    if (!isCard) {
      if (await shareScreen(screen[target].current, buildText())) onClose();
      return;
    }
    if (!card.blob) return;
    setIsSharingCard(true);
    try {
      if (await shareImage(card.blob, buildText())) onClose();
    } catch {
      toast.error(t("share.card.shareError"));
    } finally {
      setIsSharingCard(false);
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildText());
      toast.success(t("share.card.copied"));
    } catch {
      toast.error(t("share.card.copyError"));
    }
  };

  return (
    <ShareResultModalUI
      isOpen={isOpen}
      onClose={onClose}
      tab={tab}
      onTabChange={(next) => {
        setShareSettings({ tab: next });
        if (next === "screen") screen.onTargetChange(target);
      }}
      card={{
        url: card.url,
        isRendering: card.isRendering,
        isError: card.isError,
        order,
        onOrderChange: (next) => setShareSettings({ order: next }),
        shape,
        canUseLong,
        onShapeChange: (next) => setShareSettings({ shape: next }),
        showRadar,
        onShowRadarChange: (next) => setShareSettings({ showRadar: next }),
        showName,
        onShowNameChange: (next) => setShareSettings({ showName: next }),
        songs: cardSongs,
        songIndex,
        onSongChange: setPickedIndex,
        onSave: () => card.blob && saveImage(card.blob),
        onCopyText: handleCopyText,
      }}
      screen={{
        target,
        onTargetChange: (next) => {
          setShareSettings({ target: next });
          screen.onTargetChange(next);
        },
      }}
      onShare={handleShare}
      isBusy={isCapturing || isSharingCard}
      canShare={!isCard || card.blob !== null}
    />
  );
};

export default ShareResultModal;
