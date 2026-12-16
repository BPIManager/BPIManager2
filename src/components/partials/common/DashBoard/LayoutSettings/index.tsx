"use client";

import {
  DndContext,
  closestCenter,
  DragOverlay,
} from "@dnd-kit/core";
import { RotateCcw } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/responsive-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DashboardLayoutConfig,
} from "@/types/dashboard/layout";
import { ColsPreview, DropZone, WidgetRow } from "./ui";
import { useDashboardLayoutEditor } from "@/hooks/dashboard/useDashboardLayoutEditor";
import { useTranslation } from "@/hooks/common/useTranslation";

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
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={handleOpenChange}
      title={t("dashLayout.title")}
      description={t("dashLayout.savedOnDevice")}
      size="lg"
      gap={6}
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <Button variant="ghost" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            {t("dashLayout.resetDefault")}
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button onClick={handleSave}>{t("common.save")}</Button>
          </div>
        </div>
      }
    >
          <section className="flex flex-col gap-3">
            <h3 className="text-sm font-bold text-bpim-text">
              {t("dashLayout.columns")}
            </h3>
            <div className="flex gap-2">
              {([1, 2] as const).map((cols) => (
                <button
                  key={cols}
                  onClick={() => setMainCols(cols)}
                  className={cn(
                    "flex flex-1 flex-col items-center gap-1.5 rounded-lg border p-3 text-sm transition-colors",
                    draft.mainCols === cols
                      ? "border-bpim-primary bg-bpim-primary/10 text-bpim-primary font-bold"
                      : "border-bpim-border bg-bpim-surface text-bpim-muted hover:border-bpim-primary/50",
                  )}
                >
                  <ColsPreview cols={cols} />
                  <span>{cols}{t("dashLayout.colUnit")}</span>
                </button>
              ))}
            </div>
          </section>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            {/* 並べ替えのドラッグでドロワーが閉じないよう、Vaul のスワイプを止める */}
            <div data-vaul-no-drag className="flex flex-col gap-6">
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
            </div>

            <DragOverlay>
              {activeWidget && (
                <WidgetRow
                  widget={activeWidget}
                  mainCols={draft.mainCols}
                  onToggleVisible={() => { }}
                  onToggleWidth={() => { }}
                  isOverlay
                />
              )}
            </DragOverlay>
          </DndContext>
    </ResponsiveSheet>
  );
}

export default DashboardLayoutSettingsModal;
