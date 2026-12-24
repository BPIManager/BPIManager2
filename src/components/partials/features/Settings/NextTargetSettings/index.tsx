import { useState } from "react";
import { Flag, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import {
  NEXT_TARGET_MODES,
  NEXT_TARGET_RANGE,
  setNextTarget,
  useNextTarget,
  type NextTargetScope,
} from "@/hooks/songs/useNextTarget";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { NextTargetMode } from "@/utils/songs/nextTarget";

type CustomMode = keyof typeof NEXT_TARGET_RANGE;

const VALUE_KEY = { customBpi: "bpi", customRate: "rate" } as const;

const isCustom = (mode: NextTargetMode): mode is CustomMode =>
  mode in NEXT_TARGET_RANGE;

const CustomValueForm = ({
  mode,
  initial,
  onSave,
}: {
  mode: CustomMode;
  initial: number;
  onSave: (value: number) => void;
}) => {
  const { t, tFormat } = useTranslation();
  const [text, setText] = useState(String(initial));
  const { min, max } = NEXT_TARGET_RANGE[mode];
  const value = Math.round(Number(text) * 100) / 100;
  const isValid = text.trim() !== "" && value >= min && value <= max;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (isValid) onSave(value);
      }}
    >
      <Flex direction="col" gap={4}>
        <Flex direction="col" gap={2}>
          <Flex align="center" gap={2}>
            {mode === "customBpi" && <Text textStyle="heading">BPI</Text>}
            <Input
              type="number"
              step="any"
              min={min}
              max={max}
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label={t(`settings.nextTarget.mode.${mode}`)}
              aria-invalid={!isValid}
            />
            {mode === "customRate" && <Text textStyle="heading">%</Text>}
          </Flex>
          <Text textStyle="caption" tone={isValid ? "muted" : "danger"}>
            {tFormat("settings.nextTarget.range", { min, max })}
          </Text>
        </Flex>
        <Button type="submit" disabled={!isValid}>
          {t("common.save")}
        </Button>
      </Flex>
    </form>
  );
};

/** 1 つの一覧の「次の目標」。自分で決める値は、選んだときと鉛筆のボタンから別の面で入力する */
const ScopeRow = ({ scope }: { scope: NextTargetScope }) => {
  const { t } = useTranslation();
  const setting = useNextTarget(scope);
  // 閉じる動きの間も入力欄を残すため、対象と開閉は別に持つ
  const [editing, setEditing] = useState<CustomMode>("customRate");
  const [isOpen, setIsOpen] = useState(false);

  const edit = (mode: CustomMode) => {
    setEditing(mode);
    setIsOpen(true);
  };

  const { mode } = setting;
  return (
    <SettingRow
      icon={Flag}
      title={t(`settings.nextTarget.${scope}.title`)}
      description={t(`settings.nextTarget.${scope}.desc`)}
      stacked
    >
      <Flex align="center" gap={2} shrink={0}>
        <Select
          value={mode}
          onValueChange={(v) => {
            const next = v as NextTargetMode;
            if (isCustom(next)) edit(next);
            else setNextTarget(scope, { mode: next });
          }}
        >
          <Box asChild w={64}>
            <SelectTrigger aria-label={t(`settings.nextTarget.${scope}.title`)}>
              <SelectValue />
            </SelectTrigger>
          </Box>
          <SelectContent>
            {NEXT_TARGET_MODES[scope].map((m) => (
              <SelectItem key={m} value={m}>
                {t(`settings.nextTarget.mode.${m}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {isCustom(mode) && (
          <Button variant="outline" size="sm" onClick={() => edit(mode)}>
            {mode === "customBpi" ? `BPI${setting.bpi}` : `${setting.rate}%`}
            <Pencil />
          </Button>
        )}
      </Flex>
      <ResponsiveSheet
        open={isOpen}
        onOpenChange={setIsOpen}
        title={t(`settings.nextTarget.mode.${editing}`)}
        size="sm"
      >
        <CustomValueForm
          key={editing}
          mode={editing}
          initial={setting[VALUE_KEY[editing]]}
          onSave={(value) => {
            setNextTarget(scope, {
              mode: editing,
              [VALUE_KEY[editing]]: value,
            });
            setIsOpen(false);
          }}
        />
      </ResponsiveSheet>
    </SettingRow>
  );
};

/** 楽曲一覧などに出す「次の目標」の決め方 */
export default function NextTargetSettingsUi() {
  return (
    <>
      <ScopeRow scope="bpi" />
      <ScopeRow scope="all" />
    </>
  );
}
