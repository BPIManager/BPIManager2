import { useState } from "react";
import { toast } from "sonner";
import { useUser } from "@/contexts/users/UserContext";
import { DEFAULT_THEME, useCurrentThemeId } from "@/hooks/common/useTheme";
import { useTranslation } from "@/hooks/common/useTranslation";
import { saveImage, shareImage } from "@/hooks/share/shareImage";
import {
  setShareSettings,
  useShareSettings,
} from "@/hooks/share/useShareSettings";
import { topPeriodsOf, useTotalBpiShare } from "@/hooks/share/useTotalBpiShare";
import type { ThemeId } from "@/types/ui/theme";
import ShareSheetUI from "./ui";

interface ShareSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  version: string;
}

/** 総合BPIの画像と投稿文を確かめてシェアする面 */
const ShareSheet = ({
  open,
  onOpenChange,
  userId,
  version,
}: ShareSheetProps) => {
  const { t } = useTranslation();
  const { user } = useUser();
  const { showName, topPeriod } = useShareSettings();
  const periods = topPeriodsOf(version);
  const period = periods.includes(topPeriod) ? topPeriod : periods[0];
  const appTheme = useCurrentThemeId();
  const [pickedTheme, setPickedTheme] = useState<ThemeId | null>(null);
  const theme = pickedTheme ?? appTheme ?? DEFAULT_THEME;
  const share = useTotalBpiShare({
    userId: open ? userId : undefined,
    version,
    period,
    userName: showName ? (user?.userName ?? null) : null,
    theme,
  });
  // 書き換えるまでは、選んだ期間に合わせた投稿文を出す
  const [edited, setEdited] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const text = edited ?? (share.isRendering && !share.url ? "" : share.text);

  const changeOpen = (next: boolean) => {
    if (!next) {
      setEdited(null);
      setPickedTheme(null);
    }
    onOpenChange(next);
  };

  const handleShare = async () => {
    if (!share.blob) return;
    setIsSharing(true);
    try {
      if (await shareImage(share.blob, text)) changeOpen(false);
    } catch {
      toast.error(t("share.card.shareError"));
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("share.card.copied"));
    } catch {
      toast.error(t("share.card.copyError"));
    }
  };

  return (
    <ShareSheetUI
      open={open}
      onOpenChange={changeOpen}
      image={share}
      periods={periods}
      period={period}
      onPeriodChange={(topPeriod) => setShareSettings({ topPeriod })}
      theme={theme}
      onThemeChange={setPickedTheme}
      showName={showName}
      onShowNameChange={(showName) => setShareSettings({ showName })}
      text={text}
      onTextChange={setEdited}
      isLinkPrivate={user?.isPublic === 0 && text.includes(share.profileUrl)}
      onSave={() => share.blob && saveImage(share.blob)}
      onCopy={handleCopy}
      onShare={handleShare}
      isSharing={isSharing}
    />
  );
};

export default ShareSheet;
