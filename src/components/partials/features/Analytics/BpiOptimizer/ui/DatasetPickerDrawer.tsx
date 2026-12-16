import { Check, History } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { versionTitles } from "@/constants/iidx/versionTitles";
import type { IIDXVersion } from "@/types/iidx/version";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

export type DatasetSource = IIDXVersion | "self-best";

const REVERSED_VERSIONS = [...versionTitles].reverse();

const DatasetPickerDrawer = ({
  open,
  onOpenChange,
  value = null,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 現在選択中の値。選択済みの状態を持たない一回限りの選択には`null`（未指定可）を渡す */
  value?: DatasetSource | null;
  onPick: (source: DatasetSource) => void;
}) => {
  const { t } = useTranslation();

  const handlePick = (source: DatasetSource) => {
    onPick(source);
    onOpenChange(false);
  };

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      stacked
      height="tall"
      title={t("optimizer.datasetLabel")}
    >
      <Flex direction="col" gap={1}>
        <Surface
          display="flex"
          padding="sm"
          selected={value === "self-best"}
          interactive
          as="button"
          type="button"
          onClick={() => handlePick("self-best")}
          align="center"
          gap={2}
          textAlign="left"
        >
          <Box
            as={History}
            h={4}
            w={4}
            shrink={0}
            tone={value === "self-best" ? "primary" : "subtle"}
          />
          <Text flex={1} textStyle="heading" tone="default">
            {t("optimizer.datasetSelfBestLabel")}
          </Text>
          {value === "self-best" && (
            <Box as={Check} h={4} w={4} shrink={0} tone="primary" />
          )}
        </Surface>

        <Swatch paint="rule" shape="square" h="px" />

        {REVERSED_VERSIONS.map((v) => (
          <Surface
            display="flex"
            variant="sunken"
            padding="sm"
            selected={value === v.num}
            interactive
            as="button"
            key={v.num}
            type="button"
            onClick={() => handlePick(v.num)}
            align="center"
            gap={2}
            textAlign="left"
          >
            <Text flex={1} textStyle="heading" tone="default">
              {v.title}
            </Text>
            {value === v.num && (
              <Box as={Check} h={4} w={4} shrink={0} tone="primary" />
            )}
          </Surface>
        ))}
      </Flex>
    </ResponsiveSheet>
  );
};

export default DatasetPickerDrawer;
