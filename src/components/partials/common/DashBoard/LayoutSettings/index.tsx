"use client";

import { DndContext, closestCenter, DragOverlay } from "@dnd-kit/core";
import { RotateCcw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DashboardLayoutConfig } from "@/types/dashboard/layout";
import { ColsPreview, DropZone, WidgetRow } from "./ui";
import { useDashboardLayoutEditor } from "@/hooks/dashboard/useDashboardLayoutEditor";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  config: DashboardLayoutConfig;
  onSave: (config: DashboardLayoutConfig) => void;
}

function DashboardLayoutSettingsModal({
  isOpen,
  onClose,
  config,
  onSave,
}: Props) {
  const {
    draft,
    dragOverSection,
    sensors,
    mainWidgets,
    sidebarWidgets,
    activeWidget,
    handleOpenChange,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    toggleVisible,
    toggleWidth,
    setMainCols,
    handleSave,
    handleReset,
  } = useDashboardLayoutEditor({ config, onClose, onSave });
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="flex flex-col w-[92vw] max-w-lg max-h-[90dvh] border-bpim-border bg-bpim-bg p-0 overflow-hidden shadow-2xl rounded-2xl">
        <DialogHeader className="shrink-0 p-5 pb-4 border-b border-bpim-border">
          <DialogTitle className="text-lg font-bold text-bpim-text">
            {t("dashLayout.title")}
          </DialogTitle>
          <Text as="p" variant="supporting" marginTop="xs">
            {t("dashLayout.savedOnDevice")}
          </Text>
        </DialogHeader>

        <Stack gap="3xl" grow scrollable padding="2xl" minHeight="0">
          <Stack asChild gap="lg">
            <section>
              <Text as="h3" variant="strong">
                {t("dashLayout.columns")}
              </Text>
              <Inline gap="md" align="stretch">
                {([1, 2] as const).map((cols) => (
                  <Button
                    key={cols}
                    onClick={() => setMainCols(cols)}
                    display={"flex"}
                    grow={true}
                    direction={"column"}
                    align={"center"}
                    gap={"sm"}
                    radius={"lg"}
                    borderSide={"all"}
                    padding={"lg"}
                    textSize={"sm"}
                    transition={"colors"}
                    borderColor={
                      !(draft.mainCols === cols)
                        ? "default"
                        : draft.mainCols === cols
                          ? "primary"
                          : undefined
                    }
                    background={
                      draft.mainCols === cols ? "primary-soft" : undefined
                    }
                    foreground={
                      !(draft.mainCols === cols)
                        ? "muted"
                        : draft.mainCols === cols
                          ? "primary"
                          : undefined
                    }
                    textWeight={draft.mainCols === cols ? "bold" : undefined}
                    surface={!(draft.mainCols === cols) ? "base" : undefined}
                    hoverBorderColor={
                      !(draft.mainCols === cols) ? "primary-muted" : undefined
                    }
                  >
                    <ColsPreview cols={cols} />
                    <span>
                      {cols}
                      {t("dashLayout.colUnit")}
                    </span>
                  </Button>
                ))}
              </Inline>
            </section>
          </Stack>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <Stack gap="3xl">
              <DropZone
                sectionId="main"
                label={t("dashLayout.main")}
                widgets={mainWidgets}
                mainCols={draft.mainCols}
                isDragTarget={dragOverSection === "main"}
                onToggleVisible={toggleVisible}
                onToggleWidth={toggleWidth}
              />
              <DropZone
                sectionId="sidebar"
                label={t("dashLayout.sidebar")}
                widgets={sidebarWidgets}
                mainCols={draft.mainCols}
                isDragTarget={dragOverSection === "sidebar"}
                onToggleVisible={toggleVisible}
                onToggleWidth={toggleWidth}
              />
            </Stack>

            <DragOverlay>
              {activeWidget && (
                <WidgetRow
                  widget={activeWidget}
                  mainCols={draft.mainCols}
                  onToggleVisible={() => {}}
                  onToggleWidth={() => {}}
                  isOverlay
                />
              )}
            </DragOverlay>
          </DndContext>
        </Stack>

        <DialogFooter className="shrink-0 flex flex-row items-center justify-between gap-2 px-5 py-4 border-t border-bpim-border">
          <Button
            variant="ghost"
            onClick={handleReset}
            foreground="muted"
            hoverForeground="text"
            display="flex"
            align="center"
            gap="sm"
            paddingX="md"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t("dashLayout.resetDefault")}
          </Button>
          <Inline gap="md" align="stretch">
            <Button
              variant="ghost"
              onClick={onClose}
              foreground="muted"
              hoverForeground="text"
              hoverBackground="overlay-muted"
              paddingX="lg"
              size="lg"
            >
              {t("common.cancel")}
            </Button>
            <Button
              variant="primary"
              size="lg"
              onClick={handleSave}
              paddingX="2xl"
              weight="bold"
            >
              {t("common.save")}
            </Button>
          </Inline>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default DashboardLayoutSettingsModal;
