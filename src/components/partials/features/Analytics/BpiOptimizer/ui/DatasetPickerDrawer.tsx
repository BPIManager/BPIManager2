import { Check, History } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { versionTitles } from "@/constants/iidx/versionTitles";
import type { IIDXVersion } from "@/types/iidx/version";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="z-1012" overlayClassName="z-1010">
        <DrawerHeader>
          <DrawerTitle>{t("optimizer.datasetLabel")}</DrawerTitle>
        </DrawerHeader>

        <Stack
          paddingBottom="4xl"
          gap="xs"
          minHeight="0"
          scrollable
          paddingX="xl"
        >
          <Button
            variant="unstyled"
            type="button"
            onClick={() => handlePick("self-best")}
            className={cn(
              "",
              value === "self-best" ? "border-bpim-primary/40" : "",
            )}
            display={"flex"}
            align={"center"}
            gap={"comfortable"}
            radius={"lg"}
            borderSide={"all"}
            paddingX={"lg"}
            paddingY={"comfortable"}
            textAlign={"left"}
            transition={"colors"}
            background={value === "self-best" ? "primary-faint" : undefined}
            borderColor={!(value === "self-best") ? "default" : undefined}
            surface={!(value === "self-best") ? "background" : undefined}
            hoverBackground={
              !(value === "self-best") ? "overlay-base" : undefined
            }
          >
            <History
              className={cn(
                "h-4 w-4 shrink-0",
                value === "self-best"
                  ? "text-bpim-primary"
                  : "text-bpim-subtle",
              )}
            />
            <Text grow variant="strong">
              {t("optimizer.datasetSelfBestLabel")}
            </Text>
            {value === "self-best" && (
              <Check className="h-4 w-4 shrink-0 text-bpim-primary" />
            )}
          </Button>

          <div className="my-2 h-px bg-bpim-border" />

          {REVERSED_VERSIONS.map((v) => (
            <Button
              variant="unstyled"
              key={v.num}
              type="button"
              onClick={() => handlePick(v.num)}
              className={cn(
                "",
                value === v.num ? "border-bpim-primary/40" : "",
              )}
              display={"flex"}
              align={"center"}
              gap={"comfortable"}
              radius={"lg"}
              borderSide={"all"}
              paddingX={"lg"}
              paddingY={"comfortable"}
              textAlign={"left"}
              transition={"colors"}
              background={value === v.num ? "primary-faint" : undefined}
              borderColor={!(value === v.num) ? "default" : undefined}
              surface={!(value === v.num) ? "background" : undefined}
              hoverBackground={!(value === v.num) ? "overlay-base" : undefined}
            >
              <Text grow variant="strong">
                {v.title}
              </Text>
              {value === v.num && (
                <Check className="h-4 w-4 shrink-0 text-bpim-primary" />
              )}
            </Button>
          ))}
        </Stack>
      </DrawerContent>
    </Drawer>
  );
};

export default DatasetPickerDrawer;
