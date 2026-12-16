import { Check, History } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { versionTitles } from "@/constants/iidx/versionTitles";
import type { IIDXVersion } from "@/types/iidx/version";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
        <Flex
          as="button"
          type="button"
          onClick={() => handlePick("self-best")}
          align="center"
          gap={2.5}
          rounded="lg"
          border
          px={3}
          py={2.5}
          textAlign="left"
          transition="colors"
          borderColor={
            value === "self-best" ? "bpim-primary/40" : "bpim-border"
          }
          bg={value === "self-best" ? "bpim-primary/5" : "bpim-bg"}
          _hover={{ bg: value === "self-best" ? undefined : "bpim-overlay" }}
        >
          <Box
            as={History}
            h={4}
            w={4}
            shrink={0}
            color={value === "self-best" ? "bpim-primary" : "bpim-subtle"}
          />
          <Text flex={1} fontSize="sm" fontWeight="bold" color="bpim-text">
            {t("optimizer.datasetSelfBestLabel")}
          </Text>
          {value === "self-best" && (
            <Box as={Check} h={4} w={4} shrink={0} color="bpim-primary" />
          )}
        </Flex>

        <Box my={2} h="px" bg="bpim-border" />

        {REVERSED_VERSIONS.map((v) => (
          <Flex
            as="button"
            key={v.num}
            type="button"
            onClick={() => handlePick(v.num)}
            align="center"
            gap={2.5}
            rounded="lg"
            border
            px={3}
            py={2.5}
            textAlign="left"
            transition="colors"
            borderColor={value === v.num ? "bpim-primary/40" : "bpim-border"}
            bg={value === v.num ? "bpim-primary/5" : "bpim-bg"}
            _hover={{ bg: value === v.num ? undefined : "bpim-overlay" }}
          >
            <Text flex={1} fontSize="sm" fontWeight="bold" color="bpim-text">
              {v.title}
            </Text>
            {value === v.num && (
              <Box as={Check} h={4} w={4} shrink={0} color="bpim-primary" />
            )}
          </Flex>
        ))}
      </Flex>
    </ResponsiveSheet>
  );
};

export default DatasetPickerDrawer;
