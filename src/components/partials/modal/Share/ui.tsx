import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";
import NativeSelect from "@/components/ui/complex/form/native-select/native-select";
import ShareCardPreview from "@/components/ui/complex/media/share-card-preview/share-card-preview";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import type {
  ScreenTarget,
  ShareCardOrder,
  ShareCardShape,
  ShareCardSong,
  ShareTab,
} from "@/types/share/card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

interface CardProps {
  url: string | null;
  isRendering: boolean;
  isError: boolean;
  order: ShareCardOrder;
  onOrderChange: (order: ShareCardOrder) => void;
  shape: ShareCardShape;
  onShapeChange: (shape: ShareCardShape) => void;
  /** 縦長（20曲）を選べるか */
  canUseLong: boolean;
  showRadar: boolean;
  onShowRadarChange: (show: boolean) => void;
  showName: boolean;
  onShowNameChange: (show: boolean) => void;
  songs: ShareCardSong[];
  songIndex: number;
  onSongChange: (index: number) => void;
  onSave: () => void;
  onCopyText: () => void;
}

interface ScreenProps {
  target: ScreenTarget;
  onTargetChange: (target: ScreenTarget) => void;
}

interface SwitchFieldProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

interface ShareResultModalUIProps {
  isOpen: boolean;
  onClose: () => void;
  tab: ShareTab;
  onTabChange: (tab: ShareTab) => void;
  card: CardProps;
  screen: ScreenProps;
  onShare: () => void;
  isBusy: boolean;
  canShare: boolean;
}

const SwitchField = ({ id, label, checked, onChange }: SwitchFieldProps) => (
  <Flex align="center" gap={2}>
    <Switch id={id} checked={checked} onCheckedChange={onChange} />
    <Box asChild cursor="pointer" textStyle="body" tone="default">
      <Label htmlFor={id}>{label}</Label>
    </Box>
  </Flex>
);

const CardSection = ({ card, tab }: { card: CardProps; tab: ShareTab }) => {
  const { t } = useTranslation();
  return (
    <>
      <ShareCardPreview
        src={card.url}
        alt={t("share.card.alt")}
        shape={card.shape}
        busy={card.isRendering}
      />
      {card.isError && <Notice tone="danger">{t("share.card.error")}</Notice>}

      {tab === "song" && (
        <FilterField label={t("share.card.song")} htmlFor="share-card-song">
          <NativeSelect
            id="share-card-song"
            value={card.songIndex}
            onChange={(e) => card.onSongChange(Number(e.target.value))}
          >
            {card.songs.map((song, i) => (
              <option key={i} value={i}>
                {song.title}
              </option>
            ))}
          </NativeSelect>
        </FilterField>
      )}

      {tab === "day" && (
        <SegmentedControl
          fullWidth
          size="sm"
          label={t("share.order.label")}
          value={card.order}
          onChange={card.onOrderChange}
          options={[
            { value: "top", label: t("share.order.top") },
            { value: "growth", label: t("share.order.growth") },
          ]}
        />
      )}

      <SegmentedControl
        fullWidth
        size="sm"
        label={t("share.shape.label")}
        value={card.shape}
        onChange={card.onShapeChange}
        options={[
          { value: "wide", label: t("share.shape.wide") },
          { value: "tall", label: t("share.shape.tall") },
          ...(card.canUseLong
            ? [{ value: "long" as const, label: t("share.shape.long") }]
            : []),
        ]}
      />
      <Flex align="center" wrap="wrap" gap={4}>
        {tab === "day" && (
          <SwitchField
            id="share-card-radar"
            label={t("share.card.showRadar")}
            checked={card.showRadar}
            onChange={card.onShowRadarChange}
          />
        )}
        <SwitchField
          id="share-card-name"
          label={t("share.card.showName")}
          checked={card.showName}
          onChange={card.onShowNameChange}
        />
      </Flex>

      <Flex gap={2}>
        <Box asChild flex={1}>
          <Button
            variant="outline"
            size="sm"
            onClick={card.onSave}
            disabled={card.isRendering || card.isError}
          >
            {t("share.card.save")}
          </Button>
        </Box>
        <Box asChild flex={1}>
          <Button variant="outline" size="sm" onClick={card.onCopyText}>
            {t("share.card.copyText")}
          </Button>
        </Box>
      </Flex>
    </>
  );
};

const ScreenSection = ({ target, onTargetChange }: ScreenProps) => {
  const { t } = useTranslation();
  const options: { id: ScreenTarget; label: string; desc: string }[] = [
    {
      id: "summary",
      label: t("share.option.summary.label"),
      desc: t("share.option.summary.desc"),
    },
    {
      id: "ranking",
      label: t("share.option.ranking.label"),
      desc: t("share.option.ranking.desc"),
    },
    {
      id: "list",
      label: t("share.option.list.label"),
      desc: t("share.option.list.desc"),
    },
  ];

  return (
    <>
      <Text as="p" textStyle="body" prose tone="muted">
        {t("share.description")}
      </Text>

      <Flex asChild direction="col" gap={3}>
        <RadioGroup
          value={target}
          onValueChange={(value) => onTargetChange(value as ScreenTarget)}
        >
          {options.map((opt) => (
            <Surface
              display="flex"
              padding="md"
              interactive
              key={opt.id}
              align="start"
              gap={4}
            >
              <Box asChild mt={1} tone="default">
                <RadioGroupItem value={opt.id} id={opt.id} />
              </Box>
              <Flex
                asChild
                direction="col"
                gap={1}
                cursor="pointer"
                align="start"
              >
                <Label htmlFor={opt.id}>
                  <Text textStyle="heading" tone="default">
                    {opt.label}
                  </Text>
                  <Text textStyle="caption" tone="muted">
                    {opt.desc}
                  </Text>
                </Label>
              </Flex>
            </Surface>
          ))}
        </RadioGroup>
      </Flex>
    </>
  );
};

const ShareResultModalUI = ({
  isOpen,
  onClose,
  tab,
  onTabChange,
  card,
  screen,
  onShare,
  isBusy,
  canShare,
}: ShareResultModalUIProps) => {
  const { t } = useTranslation();
  return (
    <ResponsiveSheet
      size="md"
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={t("share.title")}
      footer={
        <>
          <Box asChild flex={{ sm: 1 }} tone="muted">
            <Button variant="ghost" onClick={onClose} disabled={isBusy}>
              {t("common.cancel")}
            </Button>
          </Box>
          <Box asChild flex={{ sm: 1 }} textStyle="strong">
            <Button disabled={isBusy || !canShare} onClick={onShare}>
              {isBusy ? <LoadingSpinner size="sm" /> : null}
              {isBusy ? t("share.processing") : t("share.share")}
            </Button>
          </Box>
        </>
      }
    >
      <Flex padY="sm" direction="col" gap={4}>
        <SegmentedControl
          fullWidth
          label={t("share.tab.label")}
          value={tab}
          onChange={onTabChange}
          options={[
            { value: "day", label: t("share.tab.day") },
            { value: "song", label: t("share.tab.song") },
            { value: "screen", label: t("share.tab.screen") },
          ]}
        />
        {tab === "screen" ? (
          <ScreenSection {...screen} />
        ) : (
          <CardSection card={card} tab={tab} />
        )}
      </Flex>
    </ResponsiveSheet>
  );
};

export default ShareResultModalUI;
