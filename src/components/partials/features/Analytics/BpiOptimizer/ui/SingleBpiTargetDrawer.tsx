import { useEffect, useState } from "react";
import { CircleDashed } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";

const SingleBpiTargetDrawer = ({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (targetBpi: number) => void;
  isLoading?: boolean;
}) => {
  const { t } = useTranslation();
  const [value, setValue] = useState("");

  // モーダルを開くたびに前回の入力を消す
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (open) setValue("");
  }, [open]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const parsed = parseFloat(value);
  const isValid = value.trim() !== "" && !isNaN(parsed);

  const handleSubmit = () => {
    if (!isValid) return;
    onSubmit(parsed);
  };

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      stacked
      gap={2}
      title={t("optimizer.singleBpiTarget.drawerTitle")}
      footer={
        <Button onClick={handleSubmit} disabled={!isValid || isLoading}>
          {isLoading && <Box as={CircleDashed} h={4} w={4} animate="spin" />}
          {t("optimizer.singleBpiTarget.submit")}
        </Button>
      }
    >
      <Box asChild fontSize="xs" fontWeight="black" color="bpim-muted">
        <Label>{t("optimizer.singleBpiTarget.inputLabel")}</Label>
      </Box>
      <Box
        asChild
        h={12}
        fontSize="lg"
        fontFamily="mono"
        pl={4}
        bg="bpim-bg"
        border={2}
        transition="all"
        borderColor={
          value.trim() !== "" && !isValid ? "bpim-danger" : "bpim-border"
        }
        _focus={{
          borderColor:
            value.trim() !== "" && !isValid ? undefined : "bpim-primary",
        }}
      >
        <Input
          type="number"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="50"
        />
      </Box>
      {value.trim() !== "" && !isValid && (
        <Text as="p" fontSize="xs" color="bpim-danger">
          {t("optimizer.singleBpiTarget.invalidInput")}
        </Text>
      )}
    </ResponsiveSheet>
  );
};

export default SingleBpiTargetDrawer;
