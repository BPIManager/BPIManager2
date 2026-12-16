"use client";

import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

export interface SectionOrderItem<K extends string> {
  key: K;
  label: string;
  visible: boolean;
}

export interface SectionOrderEditorProps<K extends string> {
  items: SectionOrderItem<K>[];
  onChange: (items: SectionOrderItem<K>[]) => void;
  labels: { reorder: string };
}

/**
 * ページに出すセクションの順番と表示を決める。行を長押しして並べ替え、スイッチで出し入れする
 */
export default function SectionOrderEditor<K extends string>({
  items,
  onChange,
  labels,
}: SectionOrderEditorProps<K>) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((it) => it.key === active.id);
    const to = items.findIndex((it) => it.key === over.id);
    onChange(arrayMove(items, from, to));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((it) => it.key)}
        strategy={verticalListSortingStrategy}
      >
        {/* 並べ替えのドラッグでドロワーが閉じないよう、Vaul のスワイプを止める */}
        <ol
          data-vaul-no-drag
          className="flex flex-col divide-y divide-bpim-border rounded-lg border border-bpim-border"
        >
          {items.map((item, i) => (
            <SortableRow
              key={item.key}
              item={item}
              reorderLabel={labels.reorder}
              onVisibleChange={(visible) =>
                onChange(
                  items.map((it, j) => (j === i ? { ...it, visible } : it)),
                )
              }
            />
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

function SortableRow<K extends string>({
  item,
  reorderLabel,
  onVisibleChange,
}: {
  item: SectionOrderItem<K>;
  reorderLabel: string;
  onVisibleChange: (visible: boolean) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.key });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      aria-label={`${item.label} ${reorderLabel}`}
      className={cn(
        "relative flex cursor-grab touch-manipulation items-center gap-2 px-3 py-2.5 select-none",
        isDragging &&
          "z-10 cursor-grabbing rounded-lg bg-bpim-surface-2 shadow-lg",
      )}
    >
      <GripVertical className="h-4 w-4 shrink-0 text-bpim-muted" aria-hidden />
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-xs font-bold",
          item.visible ? "text-bpim-text" : "text-bpim-muted line-through",
        )}
      >
        {item.label}
      </span>
      <Switch
        checked={item.visible}
        aria-label={item.label}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        onCheckedChange={onVisibleChange}
      />
    </li>
  );
}
