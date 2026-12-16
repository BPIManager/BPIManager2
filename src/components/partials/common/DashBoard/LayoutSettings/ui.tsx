"use client";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Eye, EyeOff, Columns, Square } from "lucide-react";
import { WidgetConfig, WidgetId, WIDGET_META } from "@/types/dashboard/layout";
import { useTranslation } from "@/hooks/common/useTranslation";
import { WIDGET_PREVIEWS } from "./widgetPreviews";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

export function ColsPreview({ cols }: { cols: 1 | 2 }) {
  return (
    <Flex gap={0.5} w={12} h={6}>
      {Array.from({ length: cols }).map((_, i) => (
        <Box key={i} flex={1} rounded="sm" bg="current" opacity={40} />
      ))}
    </Flex>
  );
}

interface WidgetRowProps {
  widget: WidgetConfig;
  mainCols: 1 | 2;
  onToggleVisible: () => void;
  onToggleWidth: () => void;
  isOverlay?: boolean;
}

export function WidgetRow({
  widget,
  mainCols,
  onToggleVisible,
  onToggleWidth,
  isOverlay = false,
}: WidgetRowProps) {
  const { t } = useTranslation();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id, disabled: isOverlay });

  const style = isOverlay
    ? {}
    : { transform: CSS.Transform.toString(transform), transition };

  const meta = WIDGET_META[widget.id];

  return (
    <Flex
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      align="center"
      gap={3}
      rounded="lg"
      border
      borderColor="bpim-border"
      bg="bpim-surface"
      padX="md"
      padY="sm"
      transition="shadow"
      select="none"
      opacity={
        !widget.visible && !isOverlay
          ? 50
          : isDragging && !isOverlay
            ? 40
            : undefined
      }
      shadow={isOverlay ? "xl" : undefined}
      ring={isOverlay ? 1 : undefined}
      ringColor={isOverlay ? "bpim-primary/40" : undefined}
    >
      <Box
        as="button"
        {...(isOverlay ? {} : { ...attributes, ...listeners })}
        cursor="grab"
        touch="none"
        tone="muted"
        _active={{ cursor: "grabbing" }}
        aria-label={t("dashboard.layoutSettings.reorderAria")}
        tabIndex={-1}
      >
        <Box as={GripVertical} h={4} w={4} />
      </Box>

      {WIDGET_PREVIEWS[widget.id]}

      <Text flex={1} truncate textStyle="lead" tone="default">
        {t(meta.label)}
      </Text>

      {widget.section === "main" && mainCols === 2 && (
        <Flex
          as="button"
          onClick={onToggleWidth}
          disabled={!widget.visible}
          align="center"
          gap={1}
          rounded
          padX="sm"
          padY="xs"
          textStyle="body"
          tone={widget.width === "half" ? "primary" : "muted"}
          transition="colors"
          bg={widget.width === "half" ? "bpim-primary/20" : "bpim-overlay/30"}
          pointerEvents={!widget.visible ? "none" : undefined}
          title={
            widget.width === "half"
              ? t("dashboard.layoutSettings.halfTitle")
              : t("dashboard.layoutSettings.fullTitle")
          }
        >
          {widget.width === "half" ? (
            <Box as={Columns} h={3} w={3} />
          ) : (
            <Box as={Square} h={3} w={3} />
          )}
          <span>
            {widget.width === "half"
              ? "1/2"
              : t("dashboard.layoutSettings.fullWidth")}
          </span>
        </Flex>
      )}

      <TextLink
        variant="quiet"
        as="button"
        onClick={onToggleVisible}
        tone="muted"
        aria-label={
          widget.visible
            ? t("dashboard.layoutSettings.hideAria")
            : t("dashboard.layoutSettings.showAria")
        }
      >
        {widget.visible ? (
          <Box as={Eye} h={4} w={4} />
        ) : (
          <Box as={EyeOff} h={4} w={4} />
        )}
      </TextLink>
    </Flex>
  );
}

export function DropZone({
  sectionId,
  label,
  widgets,
  mainCols,
  isDragTarget,
  onToggleVisible,
  onToggleWidth,
}: {
  sectionId: "main" | "sidebar";
  label: string;
  widgets: WidgetConfig[];
  mainCols: 1 | 2;
  isDragTarget: boolean;
  onToggleVisible: (id: WidgetId) => void;
  onToggleWidth: (id: WidgetId) => void;
}) {
  const { t } = useTranslation();
  return (
    <Flex direction="col" gap={2}>
      <Flex
        as="h3"
        align="baseline"
        gap={2}
        textStyle="heading"
        tone={isDragTarget ? "primary" : "default"}
        transition="colors"
      >
        {label}
        {sectionId === "main" && (
          <Text textStyle="body" tone="muted">
            {t("dashboard.layoutSettings.reorder")}
          </Text>
        )}
      </Flex>
      <SortableContext
        items={widgets.map((w) => w.id)}
        strategy={verticalListSortingStrategy}
      >
        <Flex
          minH={14}
          direction="col"
          gap={2}
          rounded="lg"
          border={2}
          borderStyle="dashed"
          pad="sm"
          transition="colors"
          borderColor={isDragTarget ? "bpim-primary/60" : "bpim-border/40"}
          bg={isDragTarget ? "bpim-primary/5" : "transparent"}
        >
          {widgets.length === 0 && (
            <Flex
              align="center"
              justify="center"
              padY="md"
              textStyle="body"
              tone="muted"
            >
              {t("dashboard.layoutSettings.dropHere")}
            </Flex>
          )}
          {widgets.map((widget) => (
            <WidgetRow
              key={widget.id}
              widget={widget}
              mainCols={mainCols}
              onToggleVisible={() => onToggleVisible(widget.id)}
              onToggleWidth={() => onToggleWidth(widget.id)}
            />
          ))}
        </Flex>
      </SortableContext>
    </Flex>
  );
}
