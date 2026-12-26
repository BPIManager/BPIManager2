import type { WidgetConfig } from "@/types/dashboard/layout";

/** 半幅のカードが 1 枚だけ余る行は、全幅にして隣の空きを埋める */
export const fillRows = (widgets: readonly WidgetConfig[]): WidgetConfig[] => {
  let hasLeft = false;
  return widgets.map((w, i) => {
    if (w.width === "full") {
      hasLeft = false;
      return w;
    }
    if (hasLeft) {
      hasLeft = false;
      return w;
    }
    if (widgets[i + 1]?.width === "half") {
      hasLeft = true;
      return w;
    }
    return { ...w, width: "full" };
  });
};
