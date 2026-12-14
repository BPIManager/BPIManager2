import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";
import {
  getLayoutExtendedClasses,
  getLayoutResponsiveClasses,
  getLayoutStyleClasses,
  layoutGapClasses,
  layoutGapXClasses,
  layoutGapYClasses,
  type LayoutProps,
  type LayoutStyleProps,
} from "@/components/ui/complex/layout/layout";
import {
  TEXT_COLOR_CLASSES,
  type TextColor,
} from "@/components/ui/complex/typography/text";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-control border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-bpim-primary text-bpim-bg hover:bg-bpim-primary/80",
        primary: "bg-bpim-primary text-bpim-bg hover:bg-bpim-primary/80",
        soft: "bg-bpim-primary/15 text-bpim-primary hover:bg-bpim-primary/25",
        outline:
          "border-bpim-border bg-bpim-bg hover:bg-bpim-surface-2 hover:text-bpim-text aria-expanded:bg-bpim-surface-2 aria-expanded:text-bpim-text",
        secondary:
          "bg-bpim-surface-2 text-bpim-text hover:bg-bpim-overlay aria-expanded:bg-bpim-surface-2 aria-expanded:text-bpim-text",
        ghost:
          "hover:bg-bpim-surface-2 hover:text-bpim-text aria-expanded:bg-bpim-surface-2 aria-expanded:text-bpim-text",
        destructive:
          "bg-bpim-danger/10 text-bpim-danger hover:bg-bpim-danger/20 focus-visible:border-bpim-danger/40 focus-visible:ring-bpim-danger/20",
        danger: "bg-bpim-danger text-bpim-bg hover:bg-bpim-danger/80",
        success: "bg-bpim-success text-bpim-bg hover:bg-bpim-success/80",
        warning: "bg-bpim-warning text-bpim-bg hover:bg-bpim-warning/80",
        info: "bg-bpim-info text-bpim-bg hover:bg-bpim-info/80",
        link: "text-bpim-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 px-2 text-xs in-data-[slot=button-group]:rounded-control has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 px-2.5 text-xs in-data-[slot=button-group]:rounded-control has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        md: "h-8 gap-1.5 px-2.5 text-sm has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        lg: "h-9 gap-1.5 px-3 text-base has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xl: "h-12 gap-2 px-5 text-lg has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-8",
        "icon-xs":
          "size-6 in-data-[slot=button-group]:rounded-control [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 in-data-[slot=button-group]:rounded-control",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

const buttonWeightClasses = {
  medium: "font-medium",
  bold: "font-bold",
  black: "font-black",
} as const;
const buttonResponsiveWidthClasses = {
  sm: "w-full sm:w-auto",
  md: "w-full md:w-auto",
} as const;
const buttonShapeClasses = {
  square: "rounded-none",
  joinedLeft: "rounded-l-none",
  joinedRight: "rounded-r-none",
  joinedTop: "rounded-t-none",
  joinedBottom: "rounded-b-none",
} as const;

type ButtonLayoutProps = Partial<
  Omit<LayoutProps, keyof React.ComponentProps<"div">>
> & {
  hoverForeground?: TextColor;
  activeScale?: "xs" | "sm" | "subtle";
  hoverBrightness?: "subtle" | "strong";
  hoverUnderline?: boolean;
  focusOutline?: "primary" | "danger";
  disabledOpacity?: 40 | 50;
  activeCursor?: "grabbing";
  touchAction?: "none";
  hoverZIndex?: "10";
  hoverLift?: "xs";
  hoverShadow?: "md" | "lg";
  order?: "last";
  truncate?: boolean;
  enabledHoverBackground?: "raised";
  activeBackground?: "raised";
  groupHoverOpacity?: 100;
  placeItems?: "center";
  activeOffset?: "none";
  focusOutlineOffset?: 1 | 2;
  hoverRing?: "primary-soft";
  focusRing?: "primary";
  focusRingWidth?: 2;
  transitionDuration?: "normal";
  underline?: boolean;
  hoverNoUnderline?: boolean;
  focusRingOffset?: "sm";
  focusRingOffsetColor?: "surface";
  disabledCursor?: "default";
  focusOverlay?: "primary";
  ringOffset?: "sm";
  ringOffsetColor?: "surface";
};

const buttonLayoutPropNames = new Set([
  "padding",
  "paddingX",
  "paddingY",
  "paddingTop",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
  "surface",
  "radius",
  "border",
  "maxWidth",
  "marginTop",
  "marginBottom",
  "marginLeft",
  "marginRight",
  "centered",
  "textAlign",
  "textSize",
  "textWeight",
  "foreground",
  "textLeading",
  "textTracking",
  "textFamily",
  "textTransform",
  "fullWidth",
  "minWidth",
  "minHeight",
  "width",
  "height",
  "maxHeight",
  "overflow",
  "overflowX",
  "overflowY",
  "position",
  "display",
  "background",
  "hoverBackground",
  "borderColor",
  "borderSide",
  "borderStyle",
  "shadow",
  "backdropBlur",
  "zIndex",
  "inset",
  "top",
  "right",
  "bottom",
  "left",
  "cursor",
  "transition",
  "scrollbar",
  "group",
  "grow",
  "noShrink",
  "shrink",
  "gap",
  "gapX",
  "gapY",
  "align",
  "justify",
  "direction",
  "wrap",
  "self",
  "opacity",
  "pointerEvents",
  "animation",
  "hoverScale",
  "hoverBorderColor",
  "divide",
  "divideColor",
  "focusWithinRing",
  "whitespace",
  "tabularNumbers",
  "backgroundGradient",
  "marginX",
  "marginY",
  "radiusEnd",
  "borderWidth",
  "overscroll",
  "scrollbarDetail",
  "scrollbarThumb",
  "scrollbarTrack",
  "animationRole",
  "groupHoverScale",
  "columnSpan",
  "lastChildBorderBottom",
  "lastChildMarginBottom",
  "negativeMarginTop",
  "elementPreviewHost",
  "templateColumns",
  "columns",
  "paddingStart",
  "paddingEnd",
  "radiusTop",
  "radiusBottom",
  "radiusEnd",
  "direction",
  "borderTopWidth",
  "borderBottomWidth",
  "borderStartWidth",
  "borderEndWidth",
  "containerName",
  "queryName",
  "queryAt",
  "queryDirection",
  "queryAlign",
  "queryColumns",
  "queryTemplateColumns",
  "queryWidth",
  "queryPaddingX",
  "queryDivide",
  "queryDivideColor",
  "queryBorderSide",
  "queryBorderTop",
  "queryRadiusStart",
  "queryRadiusTopEnd",
  "hoverForeground",
  "activeScale",
  "hoverBrightness",
  "hoverUnderline",
  "focusOutline",
  "disabledOpacity",
  "activeCursor",
  "touchAction",
  "hoverZIndex",
  "hoverLift",
  "hoverShadow",
  "order",
  "truncate",
  "enabledHoverBackground",
  "activeBackground",
  "groupHoverOpacity",
  "placeItems",
  "activeOffset",
  "focusOutlineOffset",
  "hoverRing",
  "focusRing",
  "focusRingWidth",
  "transitionDuration",
  "underline",
  "hoverNoUnderline",
  "focusRingOffset",
  "focusRingOffsetColor",
  "disabledCursor",
  "focusOverlay",
  "ringOffset",
  "ringOffsetColor",
]);
for (const breakpoint of ["sm", "md", "lg", "xl", "xxl"]) {
  for (const style of [
    "Gap",
    "GapX",
    "GapY",
    "Padding",
    "PaddingX",
    "PaddingY",
    "Width",
    "Height",
    "MinWidth",
    "MinHeight",
    "MaxWidth",
    "MaxHeight",
    "Display",
    "Overflow",
    "OverflowX",
    "OverflowY",
    "Align",
    "Justify",
    "TemplateColumns",
    "Columns",
    "ColumnSpan",
    "TextSize",
    "TextAlign",
    "MarginTop",
    "MarginBottom",
    "MarginLeft",
    "MarginRight",
    "MarginX",
    "MarginY",
  ])
    buttonLayoutPropNames.add(`${breakpoint}${style}`);
}

const buttonAlignClasses = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  baseline: "items-baseline",
  stretch: "items-stretch",
} as const;
const buttonJustifyClasses = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
} as const;

function getButtonLayoutClasses(props: ButtonLayoutProps) {
  return cn(
    props.gap && layoutGapClasses[props.gap],
    props.gapX && layoutGapXClasses[props.gapX],
    props.gapY && layoutGapYClasses[props.gapY],
    props.align && buttonAlignClasses[props.align],
    props.justify && buttonJustifyClasses[props.justify],
    props.direction && `flex-${props.direction}`,
    props.wrap && "flex-wrap",
    props.hoverForeground &&
      `hover:${TEXT_COLOR_CLASSES[props.hoverForeground]}`,
    props.activeScale === "xs" && "active:scale-90",
    props.activeScale === "sm" && "active:scale-95",
    props.activeScale === "subtle" && "active:scale-[0.98]",
    props.hoverBrightness === "subtle" && "hover:brightness-95",
    props.hoverBrightness === "strong" && "hover:brightness-110",
    props.hoverUnderline && "hover:underline",
    props.focusOutline && "focus-visible:outline-2",
    props.focusOutline === "primary" && "focus-visible:outline-bpim-primary",
    props.focusOutline === "danger" && "focus-visible:outline-bpim-danger",
    props.disabledOpacity && `disabled:opacity-${props.disabledOpacity}`,
    props.activeCursor === "grabbing" && "active:cursor-grabbing",
    props.touchAction === "none" && "touch-none",
    props.hoverZIndex === "10" && "hover:z-10",
    props.hoverLift === "xs" && "hover:-translate-y-0.5",
    props.hoverShadow && `hover:shadow-${props.hoverShadow}`,
    props.order === "last" && "order-last",
    props.truncate && "truncate",
    props.enabledHoverBackground === "raised" &&
      "enabled:hover:bg-bpim-surface-2",
    props.activeBackground === "raised" && "active:bg-bpim-surface-2",
    props.groupHoverOpacity === 100 && "group-hover:opacity-100",
    props.placeItems === "center" && "place-items-center",
    props.activeOffset === "none" && "active:not-aria-[haspopup]:translate-y-0",
    props.focusOutlineOffset &&
      `focus-visible:outline-offset-${props.focusOutlineOffset}`,
    props.hoverRing === "primary-soft" &&
      "hover:ring-2 hover:ring-bpim-primary/20",
    props.focusRing === "primary" &&
      `focus-visible:ring-${props.focusRingWidth ?? 2} focus-visible:ring-bpim-primary`,
    props.transitionDuration === "normal" && "duration-200",
    props.underline && "underline",
    props.hoverNoUnderline && "hover:no-underline",
    props.focusRingOffset === "sm" && "focus-visible:ring-offset-2",
    props.focusRingOffsetColor === "surface" &&
      "focus-visible:ring-offset-bpim-surface",
    props.disabledCursor === "default" && "disabled:cursor-default",
    props.focusOverlay === "primary" &&
      "before:absolute before:inset-0 before:rounded-2xl focus-visible:before:outline-2 focus-visible:before:outline-bpim-primary",
    props.ringOffset === "sm" && "ring-offset-2",
    props.ringOffsetColor === "surface" && "ring-offset-bpim-surface",
  );
}

function Button({
  className,
  variant = "primary",
  size = "md",
  asChild = false,
  weight = "medium",
  fullWidth = false,
  responsiveWidth,
  shape,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> &
  ButtonLayoutProps & {
    asChild?: boolean;
    weight?: keyof typeof buttonWeightClasses;
    fullWidth?: boolean;
    responsiveWidth?: keyof typeof buttonResponsiveWidthClasses;
    shape?: keyof typeof buttonShapeClasses;
  }) {
  const rest = props;
  const buttonLayoutProps = Object.fromEntries(
    Object.entries(rest).filter(([key]) => buttonLayoutPropNames.has(key)),
  ) as ButtonLayoutProps;
  const buttonElementProps = Object.fromEntries(
    Object.entries(rest).filter(([key]) => !buttonLayoutPropNames.has(key)),
  ) as React.ComponentProps<"button">;
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-weight={weight}
      className={cn(
        buttonVariants({ variant, size, className }),
        buttonWeightClasses[weight],
        shape && buttonShapeClasses[shape],
        fullWidth && "w-full",
        responsiveWidth && buttonResponsiveWidthClasses[responsiveWidth],
        getLayoutStyleClasses(buttonLayoutProps as LayoutStyleProps),
        getLayoutResponsiveClasses(buttonLayoutProps),
        getLayoutExtendedClasses(buttonLayoutProps),
        getButtonLayoutClasses(buttonLayoutProps),
      )}
      {...buttonElementProps}
    />
  );
}

export { Button, buttonVariants };
