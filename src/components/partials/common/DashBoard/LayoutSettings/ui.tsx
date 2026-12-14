"use client";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Eye, EyeOff, Columns, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { WidgetConfig, WidgetId, WIDGET_META } from "@/types/dashboard/layout";
import { useTranslation } from "@/hooks/common/useTranslation";
import { WIDGET_PREVIEWS } from "./widgetPreviews";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

export function ColsPreview({ cols }: { cols: 1 | 2 }) {
  return (
    <Inline width="12" height="6" gap="micro" align="stretch">
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="flex-1 rounded-sm bg-current opacity-40" />
      ))}
    </Inline>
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
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-3 py-2 transition-shadow select-none",
        isDragging && !isOverlay && "opacity-40",
        isOverlay && "shadow-xl ring-1 ring-bpim-primary/40",
        !widget.visible && !isOverlay && "opacity-50",
      )}
    >
      <Button
        variant="unstyled"
        {...(isOverlay ? {} : { ...attributes, ...listeners })}
        cursor="grab"
        foreground="muted"
        touchAction="none"
        activeCursor="grabbing"
        aria-label={t("dashboard.layoutSettings.reorderAria")}
        tabIndex={-1}
      >
        <GripVertical className="h-4 w-4" />
      </Button>

      {WIDGET_PREVIEWS[widget.id]}

      <Text grow variant="body" truncate>
        {t(meta.label)}
      </Text>

      {widget.section === "main" && mainCols === 2 && (
        <Button
          variant="unstyled"
          onClick={onToggleWidth}
          disabled={!widget.visible}
          display={"flex"}
          align={"center"}
          gap={"xs"}
          radius={"base"}
          paddingX={"md"}
          paddingY={"xs"}
          textSize={"xs"}
          transition={"colors"}
          background={
            !(widget.width === "half")
              ? "overlay-faint"
              : widget.width === "half"
                ? "primary-muted"
                : undefined
          }
          foreground={
            !(widget.width === "half")
              ? "muted"
              : widget.width === "half"
                ? "primary"
                : undefined
          }
          pointerEvents={!widget.visible ? "none" : undefined}
          title={
            widget.width === "half"
              ? t("dashboard.layoutSettings.halfTitle")
              : t("dashboard.layoutSettings.fullTitle")
          }
        >
          {widget.width === "half" ? (
            <Columns className="h-3 w-3" />
          ) : (
            <Square className="h-3 w-3" />
          )}
          <span>
            {widget.width === "half"
              ? "1/2"
              : t("dashboard.layoutSettings.fullWidth")}
          </span>
        </Button>
      )}

      <Button

        variant="unstyled"
        onClick={onToggleVisible}
        foreground="muted"
        transition="colors"
        hoverForeground="text"
        aria-label={
          widget.visible
            ? t("dashboard.layoutSettings.hideAria")
            : t("dashboard.layoutSettings.showAria")
        }
      >
        {widget.visible ? (
          <Eye className="h-4 w-4" />
        ) : (
          <EyeOff className="h-4 w-4" />
        )}
      </Button>
    </div>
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
    <Stack gap="md">
      <Text
        as="h3"
        variant="inherit"
        size="sm"
        weight="bold"
        color={isDragTarget ? "primary" : "text"}
        transition="colors"
      >
        {label}
        {sectionId === "main" && (
          <Text
            variant="inherit"
            size="xs"
            weight="normal"
            color="muted"
            marginStart="md"
          >
            {t("dashboard.layoutSettings.reorder")}
          </Text>
        )}
      </Text>
      <SortableContext
        items={widgets.map((w) => w.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          className={cn(
            "flex min-h-14 flex-col gap-2 rounded-lg border-2 border-dashed p-2 transition-colors",
            isDragTarget
              ? "border-bpim-primary/60 bg-bpim-primary/5"
              : "border-bpim-border/40 bg-transparent",
          )}
        >
          {widgets.length === 0 && (
            <Inline asChild align="center" justify="center" paddingY="lg">
              <Text as="div" variant="supporting">
                {t("dashboard.layoutSettings.dropHere")}
              </Text>
            </Inline>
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
        </div>
      </SortableContext>
    </Stack>
  );
}
