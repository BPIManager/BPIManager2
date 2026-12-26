import Notice from "@/components/ui/complex/feedback/notice/notice";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";
import ThemeSwatches from "@/components/ui/complex/form/theme-swatches/theme-swatches";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import ShareCardPreview from "@/components/ui/complex/media/share-card-preview/share-card-preview";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { THEMES } from "@/hooks/common/useTheme";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TopPeriod } from "@/types/share/totalBpi";
import type { ThemeId } from "@/types/ui/theme";

interface ShareSheetUIProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  image: { url: string | null; isRendering: boolean; isError: boolean };
  periods: TopPeriod[];
  period: TopPeriod;
  onPeriodChange: (period: TopPeriod) => void;
  /** 画像だけに使うテーマ */
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  showName: boolean;
  onShowNameChange: (show: boolean) => void;
  text: string;
  onTextChange: (text: string) => void;
  /** 投稿文に、非公開のプロフィールへのリンクが入っているか */
  isLinkPrivate: boolean;
  onSave: () => void;
  onCopy: () => void;
  onShare: () => void;
  isSharing: boolean;
}

const ShareSheetUI = ({
  open,
  onOpenChange,
  image,
  periods,
  period,
  onPeriodChange,
  theme,
  onThemeChange,
  showName,
  onShowNameChange,
  text,
  onTextChange,
  isLinkPrivate,
  onSave,
  onCopy,
  onShare,
  isSharing,
}: ShareSheetUIProps) => {
  const { t } = useTranslation();
  const isReady = !image.isRendering && !image.isError;

  return (
    <ResponsiveSheet
      size="md"
      open={open}
      onOpenChange={onOpenChange}
      title={t("share.totalBpi.title")}
      grabber
      footer={
        <>
          <Box asChild flex={{ sm: 1 }} tone="muted">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
          </Box>
          <Box asChild flex={{ sm: 1 }} textStyle="strong">
            <Button disabled={!isReady || isSharing} onClick={onShare}>
              {isSharing ? <LoadingSpinner size="sm" /> : null}
              {isSharing ? t("share.processing") : t("share.share")}
            </Button>
          </Box>
        </>
      }
    >
      <Flex padY="sm" direction="col" gap={4}>
        <ShareCardPreview
          src={image.url}
          alt={t("share.card.alt")}
          shape="wide"
          busy={image.isRendering}
        />
        {image.isError && (
          <Notice tone="danger">{t("share.card.error")}</Notice>
        )}
        <ThemeSwatches
          label={t("share.theme")}
          themes={THEMES}
          value={theme}
          onChange={onThemeChange}
        />
        {periods.length > 1 && (
          <SegmentedControl
            fullWidth
            size="sm"
            label={t("share.top.label")}
            value={period}
            onChange={onPeriodChange}
            options={periods.map((value) => ({
              value,
              label: t(`share.top.${value}`),
            }))}
          />
        )}
        <Flex align="center" gap={2}>
          <Switch
            id="total-bpi-share-name"
            checked={showName}
            onCheckedChange={onShowNameChange}
          />
          <Box asChild cursor="pointer" textStyle="body" tone="default">
            <Label htmlFor="total-bpi-share-name">
              {t("share.card.showName")}
            </Label>
          </Box>
        </Flex>
        {isLinkPrivate && (
          <Notice tone="warning">{t("share.privateLink")}</Notice>
        )}
        <FilterField label={t("share.text")} htmlFor="total-bpi-share-text">
          <Textarea
            id="total-bpi-share-text"
            rows={5}
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
          />
        </FilterField>
        <Flex gap={2}>
          <Box asChild flex={1}>
            <Button
              variant="outline"
              size="sm"
              onClick={onSave}
              disabled={!isReady}
            >
              {t("share.card.save")}
            </Button>
          </Box>
          <Box asChild flex={1}>
            <Button variant="outline" size="sm" onClick={onCopy}>
              {t("share.card.copyText")}
            </Button>
          </Box>
        </Flex>
      </Flex>
    </ResponsiveSheet>
  );
};

export default ShareSheetUI;
