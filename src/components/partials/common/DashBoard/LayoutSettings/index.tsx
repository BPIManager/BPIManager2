"use client";

import { DndContext, closestCenter, DragOverlay } from "@dnd-kit/core";
import { RotateCcw } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { DashboardLayoutConfig } from "@/types/dashboard/layout";
import { ColsPreview, DropZone, WidgetRow } from "./ui";
import { useDashboardLayoutEditor } from "@/hooks/dashboard/useDashboardLayoutEditor";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
        <Flex w="full" align="center" justify="between" gap={2}>
          <Button variant="ghost" onClick={handleReset}>
            <Box as={RotateCcw} h={3.5} w={3.5} />
            {t("dashLayout.resetDefault")}
          </Button>
          <Flex gap={2}>
            <Button variant="ghost" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button onClick={handleSave}>{t("common.save")}</Button>
          </Flex>
        </Flex>
      }
    >
      <Flex as="section" direction="col" gap={3}>
        <Text as="h3" textStyle="heading" tone="default">
          {t("dashLayout.columns")}
        </Text>
        <Flex gap={2}>
          {([1, 2] as const).map((cols) => (
            <Surface
              display="flex"
              padding="md"
              selected={draft.mainCols === cols}
              interactive
              as="button"
              key={cols}
              onClick={() => setMainCols(cols)}
              flex={1}
              direction="col"
              align="center"
              gap={1.5}
              textStyle={draft.mainCols === cols ? "heading" : "lead"}
              tone={draft.mainCols === cols ? "primary" : "muted"}
            >
              <ColsPreview cols={cols} />
              <span>
                {cols}
                {t("dashLayout.colUnit")}
              </span>
            </Surface>
          ))}
        </Flex>
      </Flex>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {/* 並べ替えのドラッグでドロワーが閉じないよう、Vaul のスワイプを止める */}
        <Flex data-vaul-no-drag direction="col" gap={6}>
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
        </Flex>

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
    </ResponsiveSheet>
  );
}

export default DashboardLayoutSettingsModal;
