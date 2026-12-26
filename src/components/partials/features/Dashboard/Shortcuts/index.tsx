import { useState } from "react";
import { LayoutGrid, RotateCcw } from "lucide-react";
import {
  ALL_SHORTCUTS,
  SHORTCUT_GROUPS,
  type DashboardShortcut,
  type ShortcutContext,
} from "@/constants/dashboard/shortcuts";
import { useShortcuts } from "@/hooks/dashboard/useShortcuts";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Button } from "@/components/ui/button";
import Flex from "@/components/ui/complex/layout/box/flex";
import ShortcutTile, {
  ShortcutEditTile,
  ShortcutRow,
} from "@/components/ui/complex/navigation/shortcut-tile/shortcut-tile";
import ShortcutPicker, {
  ShortcutSlots,
} from "@/components/ui/complex/form/shortcut-picker/shortcut-picker";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";

/** よく使うページへのショートカット 3 つと、中身を選び直す面 */
const Shortcuts = (context: ShortcutContext) => {
  const { t } = useTranslation();
  const { ids, slot, setSlot, choose, reset } = useShortcuts();
  const [isOpen, setIsOpen] = useState(false);

  const shortcuts = ids.flatMap(
    (id) => ALL_SHORTCUTS.find((s) => s.id === id) ?? [],
  );
  const toChoice = ({ id, label, icon: Icon }: DashboardShortcut) => ({
    id,
    label: t(label),
    icon: <Icon aria-hidden />,
  });

  return (
    <>
      <ShortcutRow aria-label={t("dashboard.shortcut.title")}>
        {shortcuts.map((s) => (
          <ShortcutTile key={s.id} {...toChoice(s)} href={s.href(context)} />
        ))}
        <ShortcutEditTile
          icon={<LayoutGrid aria-hidden />}
          label={t("dashboard.shortcut.customize")}
          aria-haspopup="dialog"
          onClick={() => {
            setSlot(0);
            setIsOpen(true);
          }}
        />
      </ShortcutRow>

      <ResponsiveSheet
        open={isOpen}
        onOpenChange={setIsOpen}
        title={t("dashboard.shortcut.title")}
        headerExtra={
          <ShortcutSlots
            label={t("dashboard.shortcut.slot")}
            slots={shortcuts.map(toChoice)}
            selected={slot}
            onSelect={setSlot}
          />
        }
        footer={
          <Flex w="full" justify="between">
            <Button variant="ghost" onClick={reset}>
              <RotateCcw aria-hidden />
              {t("dashboard.shortcut.reset")}
            </Button>
            <Button onClick={() => setIsOpen(false)}>
              {t("dashboard.shortcut.done")}
            </Button>
          </Flex>
        }
      >
        <ShortcutPicker
          groups={SHORTCUT_GROUPS.map((g) => ({
            label: t(g.label),
            items: g.items.map(toChoice),
          }))}
          slots={ids}
          selected={slot}
          onChoose={choose}
          selectedLabel={t("dashboard.shortcut.selected")}
          swapLabel={t("dashboard.shortcut.swap")}
        />
      </ResponsiveSheet>
    </>
  );
};

export default Shortcuts;
