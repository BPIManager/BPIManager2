import { createElement, type ComponentProps, type ElementType } from "react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";
import {
  TEXT_COLOR_CLASSES,
  TEXT_SIZE_CLASSES,
  TEXT_WEIGHT_CLASSES,
  type TextColor,
  type TextFamily,
  type TextLeading,
  type TextSize,
  type TextTracking,
  type TextTransform,
  type TextWeight,
} from "@/components/ui/complex/typography/text";

export const layoutGapClasses = {
  none: "gap-0",
  micro: "gap-0.5",
  xs: "gap-1",
  sm: "gap-1.5",
  md: "gap-2",
  comfortable: "gap-2.5",
  lg: "gap-3",
  xl: "gap-4",
  "2xl": "gap-5",
  "3xl": "gap-6",
  "4xl": "gap-8",
  "5xl": "gap-10",
  "6xl": "gap-12",
  "7xl": "gap-14",
  "8xl": "gap-16",
} as const;

export const layoutGapXClasses = {
  none: "gap-x-0",
  micro: "gap-x-0.5",
  xs: "gap-x-1",
  sm: "gap-x-1.5",
  md: "gap-x-2",
  comfortable: "gap-x-2.5",
  lg: "gap-x-3",
  xl: "gap-x-4",
  "2xl": "gap-x-5",
  "3xl": "gap-x-6",
  "4xl": "gap-x-8",
  "5xl": "gap-x-10",
  "6xl": "gap-x-12",
  "7xl": "gap-x-14",
  "8xl": "gap-x-16",
} as const;

export const layoutGapYClasses = {
  none: "gap-y-0",
  micro: "gap-y-0.5",
  xs: "gap-y-1",
  sm: "gap-y-1.5",
  md: "gap-y-2",
  comfortable: "gap-y-2.5",
  lg: "gap-y-3",
  xl: "gap-y-4",
  "2xl": "gap-y-5",
  "3xl": "gap-y-6",
  "4xl": "gap-y-8",
  "5xl": "gap-y-10",
  "6xl": "gap-y-12",
  "7xl": "gap-y-14",
  "8xl": "gap-y-16",
} as const;

export type LayoutGap = keyof typeof layoutGapClasses;

export const layoutInsetClasses = {
  none: "p-0",
  micro: "p-0.5",
  xs: "p-1",
  sm: "p-1.5",
  md: "p-2",
  comfortable: "p-2.5",
  lg: "p-3",
  xl: "p-4",
  "2xl": "p-5",
  "3xl": "p-6",
  "4xl": "p-8",
  "5xl": "p-10",
  "6xl": "p-12",
  "7xl": "p-14",
  "8xl": "p-16",
  "9xl": "p-20",
  "10xl": "p-24",
  "17": "p-17",
  "6.25": "p-6.25",
  "7": "p-7",
  "9": "p-9",
} as const;

export const layoutInsetXClasses = {
  none: "px-0",
  micro: "px-0.5",
  xs: "px-1",
  sm: "px-1.5",
  md: "px-2",
  comfortable: "px-2.5",
  lg: "px-3",
  xl: "px-4",
  "2xl": "px-5",
  "3xl": "px-6",
  "4xl": "px-8",
  "5xl": "px-10",
  "6xl": "px-12",
  "7xl": "px-14",
  "8xl": "px-16",
  "9xl": "px-20",
  "10xl": "px-24",
  "17": "px-17",
  "6.25": "px-6.25",
  "7": "px-7",
  "9": "px-9",
} as const;

export const layoutInsetYClasses = {
  none: "py-0",
  micro: "py-0.5",
  xs: "py-1",
  sm: "py-1.5",
  md: "py-2",
  comfortable: "py-2.5",
  lg: "py-3",
  xl: "py-4",
  "2xl": "py-5",
  "3xl": "py-6",
  "4xl": "py-8",
  "5xl": "py-10",
  "6xl": "py-12",
  "7xl": "py-14",
  "8xl": "py-16",
  "9xl": "py-20",
  "10xl": "py-24",
  "17": "py-17",
  "6.25": "py-6.25",
  "7": "py-7",
  "9": "py-9",
} as const;

export type LayoutInset = keyof typeof layoutInsetClasses;

const layoutDimensionClasses = {
  auto: "auto",
  fit: "fit",
  full: "full",
  screen: "screen",
  "0": "0",
  "0.5": "0.5",
  "1": "1",
  "1.5": "1.5",
  "2": "2",
  "2.5": "2.5",
  "2.75": "2.75",
  "3": "3",
  "3.5": "3.5",
  "4": "4",
  "5": "5",
  "6": "6",
  "6.25": "6.25",
  "6.5": "6.5",
  "7": "7",
  "7.5": "7.5",
  "8": "8",
  "9": "9",
  "10": "10",
  "11": "11",
  "12": "12",
  "12.5": "12.5",
  "13": "13",
  "14": "14",
  "15": "15",
  "16": "16",
  "18": "18",
  "20": "20",
  "22": "22",
  "24": "24",
  "25": "25",
  "27.5": "27.5",
  "28": "28",
  "32": "32",
  "36": "36",
  "37.5": "37.5",
  "40": "40",
  "45": "45",
  "46": "46",
  "48": "48",
  "56": "56",
  "60": "60",
  "62.5": "62.5",
  "64": "64",
  "65": "65",
  "68": "68",
  "72": "72",
  "75": "75",
  "80": "80",
  "96": "96",
  "112": "112",
  "112.5": "112.5",
  "128": "128",
  max: "max",
  "90vh": "[90vh]",
  "2.25": "2.25",
  "4.5": "4.5",
  "22.5": "22.5",
  "30": "30",
  "32.5": "32.5",
  "35": "35",
  "48.75": "48.75",
  "55": "55",
  svh: "svh",
} as const;
type LayoutDimension = keyof typeof layoutDimensionClasses;

const layoutOverflowClasses = {
  visible: "visible",
  hidden: "hidden",
  clip: "clip",
  auto: "auto",
  scroll: "scroll",
} as const;
type LayoutOverflow = keyof typeof layoutOverflowClasses;

const layoutDisplayClasses = {
  block: "block",
  inline: "inline",
  "inline-block": "inline-block",
  flex: "flex",
  grid: "grid",
  hidden: "hidden",
} as const;
type LayoutDisplay = keyof typeof layoutDisplayClasses;

const layoutOffsetClasses = {
  "0": "0",
  "0.5": "0.5",
  "1": "1",
  "2": "2",
  "2.5": "2.5",
  "3": "3",
  "4": "4",
  "6": "6",
  "8": "8",
  full: "full",
} as const;
type LayoutOffset = keyof typeof layoutOffsetClasses;

const layoutZIndexClasses = {
  auto: "z-auto",
  "0": "z-0",
  "10": "z-10",
  "20": "z-20",
  "30": "z-30",
  "40": "z-40",
  "50": "z-50",
  "1000": "z-1000",
} as const;
const layoutBorderStyleClasses = {
  solid: "border-solid",
  dashed: "border-dashed",
  dotted: "border-dotted",
} as const;
const layoutCursorClasses = {
  default: "cursor-default",
  pointer: "cursor-pointer",
  grab: "cursor-grab",
  grabbing: "cursor-grabbing",
} as const;
const layoutTransitionClasses = {
  colors: "transition-colors",
  all: "transition-all",
  transform: "transition-transform",
  opacity: "transition-opacity",
} as const;
const layoutScrollbarClasses = {
  custom: "custom-scrollbar",
  thin: "scrollbar-thin",
  hidden: "scrollbar-hide",
} as const;

const layoutPositionClasses = {
  static: "static",
  relative: "relative",
  absolute: "absolute",
  fixed: "fixed",
  sticky: "sticky",
} as const;
type LayoutPosition = keyof typeof layoutPositionClasses;

const layoutMaxHeightClasses = {
  none: "max-h-none",
  full: "max-h-full",
  screen: "max-h-screen",
  "56": "max-h-56",
  "60": "max-h-60",
  "64": "max-h-64",
  "72": "max-h-72",
  "80": "max-h-80",
  "96": "max-h-96",
  "100": "max-h-100",
  "125": "max-h-125",
  "30": "max-h-30",
  "65vh": "max-h-[65vh]",
  "70vh": "max-h-[70vh]",
  "60dvh": "max-h-[60dvh]",
  "45svh": "max-h-[45svh]",
  popover: "max-h-[min(70vh,var(--radix-popover-content-available-height))]",
} as const;
type LayoutMaxHeight = keyof typeof layoutMaxHeightClasses;

const layoutShadowClasses = {
  none: "shadow-none",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
  xl: "shadow-xl",
  "2xl": "shadow-2xl",
  inner: "shadow-inner",
} as const;

const layoutSurfaceClasses = {
  background: "bg-bpim-bg",
  base: "bg-bpim-surface",
  subtle: "bg-bpim-surface-2/60",
  raised: "bg-bpim-surface-2",
  overlay: "bg-bpim-overlay",
} as const;

const layoutBackgroundClasses = {
  transparent: "bg-transparent",
  white: "bg-white",
  theme: "bg-background",
  "surface-1": "bg-bpim-surface-1",
  "surface-1-soft": "bg-bpim-surface-1/60",
  "surface-3": "bg-bpim-surface-3",
  card: "bg-bpim-card",
  "card-soft": "bg-bpim-card/50",
  "background-soft": "bg-bpim-bg/40",
  "background-soft-50": "bg-bpim-bg/50",
  "background-faint": "bg-bpim-bg/20",
  "surface-soft": "bg-bpim-surface/50",
  "raised-soft": "bg-bpim-surface-2/40",
  "raised-faint": "bg-bpim-surface-2/30",
  "primary-faint": "bg-bpim-primary/5",
  "primary-subtle": "bg-bpim-primary/8",
  "overlay-faint": "bg-bpim-overlay/30",
  "overlay-muted": "bg-bpim-overlay/50",
  "danger-faint": "bg-bpim-danger/5",
  "muted-soft": "bg-bpim-muted/15",
  "primary-dim": "bg-bpim-primary-dim/60",
  "amber-soft": "bg-amber-500/10",
  "yellow-soft": "bg-yellow-950/10",
  "background-translucent": "bg-bpim-bg/80",
  "background-soft-30": "bg-bpim-bg/30",
  "surface-faint": "bg-bpim-surface/40",
  "warning-soft": "bg-bpim-warning/10",
  "warning-faint": "bg-bpim-warning/5",
  "yellow-faint": "bg-yellow-500/5",
  "green-soft": "bg-emerald-400/10",
  emerald: "bg-emerald-400",
  "danger-faint-8": "bg-bpim-danger/8",
  "background-secondary": "bg-bpim-bg-secondary",
  "background-soft-60": "bg-bpim-bg/60",
  "surface-1-faint": "bg-bpim-surface-1/60",
  "surface-2-soft": "bg-bpim-surface-2/40",
  "overlay-soft": "bg-bpim-overlay/40",
  "overlay-strong": "bg-bpim-overlay/60",
  "overlay-80": "bg-bpim-overlay/80",
  "pink-soft": "bg-pink-400/10",
  "pink-muted": "bg-pink-600/10",
  "emerald-faint": "bg-emerald-400/5",
  "yellow-alert-soft": "bg-yellow-500/10",
  "line-faint": "bg-[#00B900]/5",
  primary: "bg-bpim-primary",
  "primary-soft": "bg-bpim-primary/10",
  "primary-muted": "bg-bpim-primary/20",
  danger: "bg-bpim-danger",
  "danger-soft": "bg-bpim-danger/10",
  success: "bg-bpim-success",
  "success-soft": "bg-bpim-success/10",
  warning: "bg-bpim-warning",
  info: "bg-bpim-info",
  "info-soft": "bg-bpim-info/10",
  "info-muted": "bg-bpim-info/20",
  overlay: "bg-bpim-overlay",
} as const;

const layoutHoverBackgroundClasses = {
  primary: "hover:bg-bpim-primary",
  "surface-3": "hover:bg-bpim-surface-3",
  "surface-2-soft-90": "hover:bg-bpim-surface-2/90",
  raised: "hover:bg-bpim-surface-2",
  overlay: "hover:bg-bpim-overlay/60",
  "overlay-muted": "hover:bg-bpim-overlay/50",
  "overlay-base": "hover:bg-bpim-overlay",
  "primary-faint": "hover:bg-bpim-primary/5",
  "primary-soft": "hover:bg-bpim-primary/10",
  "primary-muted": "hover:bg-bpim-primary/20",
  "primary-strong": "hover:bg-bpim-primary/80",
  "danger-soft": "hover:bg-bpim-danger/10",
  "danger-muted": "hover:bg-bpim-danger/20",
  "white-soft": "hover:bg-white/10",
  "overlay-soft": "hover:bg-bpim-overlay/40",
  border: "hover:bg-bpim-border",
  "background-soft": "hover:bg-bpim-bg/60",
  "warning-soft": "hover:bg-bpim-warning/10",
  "warning-muted": "hover:bg-bpim-warning/20",
  "success-soft": "hover:bg-bpim-success/10",
  "info-muted": "hover:bg-bpim-info/40",
  "emerald-soft": "hover:bg-emerald-400/10",
  "pink-soft": "hover:bg-pink-400/10",
  "yellow-muted": "hover:bg-yellow-500/20",
  "yellow-strong-soft": "hover:bg-yellow-500/20",
  "line-soft": "hover:bg-[#00B900]/10",
} as const;

const layoutBackdropBlurClasses = {
  sm: "backdrop-blur-sm",
  md: "backdrop-blur-md",
  lg: "backdrop-blur-lg",
} as const;

const layoutBorderColorClasses = {
  default: "border-bpim-border",
  subtle: "border-bpim-border/60",
  muted: "border-bpim-border/50",
  "warning-soft": "border-bpim-warning/30",
  "amber-soft": "border-amber-500/30",
  "blue-soft": "border-blue-500/20",
  "blue-strong": "border-blue-700/50",
  "yellow-soft": "border-yellow-600/50",
  "yellow-faint": "border-yellow-500/20",
  "red-soft": "border-red-900/30",
  "success-soft": "border-bpim-success/40",
  "warning-strong-soft": "border-bpim-warning/40",
  "danger-strong-soft": "border-bpim-danger/40",
  "danger-muted": "border-bpim-danger/50",
  "yellow-strong": "border-yellow-500/50",
  "line-soft": "border-[#00B900]/30",
  "line-muted": "border-[#00B900]/50",
  "emerald-soft": "border-emerald-400/30",
  "pink-soft": "border-pink-400/20",
  "white-faint-2": "border-white/[0.02]",
  "white-faint": "border-white/[0.02]",
  primary: "border-bpim-primary",
  "primary-soft": "border-bpim-primary/30",
  "primary-faint-20": "border-bpim-primary/20",
  danger: "border-bpim-danger",
  "danger-soft": "border-bpim-danger/30",
  success: "border-bpim-success",
  warning: "border-bpim-warning",
  white: "border-white",
  transparent: "border-transparent",
} as const;

const layoutBorderSideClasses = {
  all: "border",
  top: "border-t",
  bottom: "border-b",
  start: "border-s",
  end: "border-e",
  "y-end": "border-y border-r",
  "x-start": "border-x border-l",
  x: "border-x",
  y: "border-y",
} as const;

const layoutRadiusClasses = {
  none: "rounded-none",
  xs: "rounded-xs",
  base: "rounded",
  control: "rounded-control",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  card: "rounded-xl",
  prominent: "rounded-2xl",
  "3xl": "rounded-3xl",
  full: "rounded-full",
} as const;

const layoutBorderClasses = {
  none: "border-0",
  subtle: "border border-bpim-border/60",
  default: "border border-bpim-border",
  strong: "border-2 border-bpim-border",
} as const;

const layoutTextAlignClasses = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
} as const;
const layoutTextLeadingClasses: Record<TextLeading, string> = {
  none: "leading-none",
  tight: "leading-tight",
  snug: "leading-snug",
  normal: "leading-normal",
  relaxed: "leading-relaxed",
  loose: "leading-loose",
  "10px": "leading-[10px]",
  "1.2": "leading-[1.2]",
};
const layoutTextTrackingClasses: Record<TextTracking, string> = {
  tighter: "tracking-tighter",
  tight: "tracking-tight",
  normal: "tracking-normal",
  wide: "tracking-wide",
  wider: "tracking-wider",
  widest: "tracking-widest",
  "display-tight": "tracking-[0.15em]",
  display: "tracking-[0.2em]",
  "display-wide": "tracking-[0.25em]",
  "display-widest": "tracking-[0.3em]",
};
const layoutTextTransformClasses: Record<TextTransform, string> = {
  uppercase: "uppercase",
  lowercase: "lowercase",
  capitalize: "capitalize",
  normal: "normal-case",
};
const layoutMinWidthClasses = {
  auto: "min-w-auto",
  "0": "min-w-0",
  full: "min-w-full",
  fit: "min-w-fit",
  "4": "min-w-4",
  "5": "min-w-5",
  "6": "min-w-6",
  "7": "min-w-7",
  "8": "min-w-8",
  "9": "min-w-9",
  "10": "min-w-10",
  "14": "min-w-14",
  "20": "min-w-20",
  "22": "min-w-22",
  "24": "min-w-24",
  "25": "min-w-25",
  "28": "min-w-28",
  "32": "min-w-32",
  "40": "min-w-40",
  "48": "min-w-48",
  "60": "min-w-60",
  "64": "min-w-64",
  "11": "min-w-11",
  "12": "min-w-12",
  "13": "min-w-13",
  "15": "min-w-15",
  "16": "min-w-16",
  "18": "min-w-18",
  "45": "min-w-45",
  "56": "min-w-56",
} as const;
const layoutMinHeightClasses = {
  "0": "min-h-0",
  full: "min-h-full",
  screen: "min-h-screen",
  svh: "min-h-svh",
  "30vh": "min-h-[30vh]",
  "60vh": "min-h-[60vh]",
  "80vh": "min-h-[80vh]",
  "10": "min-h-10",
  "35": "min-h-35",
  "45": "min-h-45",
  "8": "min-h-8",
  "10.5": "min-h-10.5",
  "64": "min-h-64",
} as const;

const layoutMaxWidthClasses = {
  xs: "max-w-xs",
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
  prose: "max-w-prose",
  screen: "max-w-screen",
  full: "max-w-full",
  "100": "max-w-100",
  "15": "max-w-15",
  "60": "max-w-60",
} as const;

const layoutMarginClasses = {
  none: "mt-0",
  micro: "mt-0.5",
  xs: "mt-1",
  sm: "mt-1.5",
  md: "mt-2",
  comfortable: "mt-2.5",
  lg: "mt-3",
  xl: "mt-4",
  "2xl": "mt-5",
  "3xl": "mt-6",
  "4xl": "mt-8",
  "5xl": "mt-10",
  "6xl": "mt-12",
  "7xl": "mt-14",
  "8xl": "mt-16",
} as const;

const layoutMarginBottomClasses = {
  none: "mb-0",
  micro: "mb-0.5",
  xs: "mb-1",
  sm: "mb-1.5",
  md: "mb-2",
  comfortable: "mb-2.5",
  lg: "mb-3",
  xl: "mb-4",
  "2xl": "mb-5",
  "3xl": "mb-6",
  "4xl": "mb-8",
  "5xl": "mb-10",
  "6xl": "mb-12",
  "7xl": "mb-14",
  "8xl": "mb-16",
} as const;

const gridColumnClasses = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
  7: "grid-cols-7",
  8: "grid-cols-8",
  9: "grid-cols-9",
  10: "grid-cols-10",
  11: "grid-cols-11",
  12: "grid-cols-12",
} as const;

const responsiveGridColumnClasses = {
  sm: {
    1: "sm:grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
    4: "sm:grid-cols-4",
    5: "sm:grid-cols-5",
    6: "sm:grid-cols-6",
    7: "sm:grid-cols-7",
    8: "sm:grid-cols-8",
    9: "sm:grid-cols-9",
    10: "sm:grid-cols-10",
    11: "sm:grid-cols-11",
    12: "sm:grid-cols-12",
  },
  md: {
    1: "md:grid-cols-1",
    2: "md:grid-cols-2",
    3: "md:grid-cols-3",
    4: "md:grid-cols-4",
    5: "md:grid-cols-5",
    6: "md:grid-cols-6",
    7: "md:grid-cols-7",
    8: "md:grid-cols-8",
    9: "md:grid-cols-9",
    10: "md:grid-cols-10",
    11: "md:grid-cols-11",
    12: "md:grid-cols-12",
  },
  lg: {
    1: "lg:grid-cols-1",
    2: "lg:grid-cols-2",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
    5: "lg:grid-cols-5",
    6: "lg:grid-cols-6",
    7: "lg:grid-cols-7",
    8: "lg:grid-cols-8",
    9: "lg:grid-cols-9",
    10: "lg:grid-cols-10",
    11: "lg:grid-cols-11",
    12: "lg:grid-cols-12",
  },
  xl: {
    1: "xl:grid-cols-1",
    2: "xl:grid-cols-2",
    3: "xl:grid-cols-3",
    4: "xl:grid-cols-4",
    5: "xl:grid-cols-5",
    6: "xl:grid-cols-6",
    7: "xl:grid-cols-7",
    8: "xl:grid-cols-8",
    9: "xl:grid-cols-9",
    10: "xl:grid-cols-10",
    11: "xl:grid-cols-11",
    12: "xl:grid-cols-12",
  },
  "2xl": {
    1: "2xl:grid-cols-1",
    2: "2xl:grid-cols-2",
    3: "2xl:grid-cols-3",
    4: "2xl:grid-cols-4",
    5: "2xl:grid-cols-5",
    6: "2xl:grid-cols-6",
    7: "2xl:grid-cols-7",
    8: "2xl:grid-cols-8",
    9: "2xl:grid-cols-9",
    10: "2xl:grid-cols-10",
    11: "2xl:grid-cols-11",
    12: "2xl:grid-cols-12",
  },
} as const;

const layoutGridTemplateClasses = {
  "auto-row": "grid-cols-[1fr_auto]",
  "date-range": "grid-cols-[1fr_auto_1fr]",
  "profile-stats": "grid-cols-[1fr_2fr_2fr]",
  "arena-rank": "grid-cols-[48px_1fr_52px_52px_52px]",
  "rank-growth": "grid-cols-[minmax(0,1fr)_4.5rem_4.5rem_4.5rem]",
  "element-chart": "grid-cols-[6.5rem_minmax(0,1fr)_3.5rem]",
  "timeline-header": "grid-cols-[32px_1fr]",
  timeline: "grid-cols-[28px_1.5fr_1fr_1fr_1.2fr]",
  "timeline-auto": "grid-cols-[auto_1fr]",
  "video-two-one": "grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
  "video-three-two": "grid-cols-[minmax(0,3fr)_minmax(0,2fr)]",
  "video-two-three": "grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
  "video-one-two": "grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
  "score-row": "grid-cols-[32px_12px_70px_70px]",
  "judge-timeline": "grid-cols-[2.75rem_minmax(0,1fr)]",
  "comparison-bars": "grid-cols-[minmax(0,1fr)_3rem]",
  "sidebar-260": "grid-cols-[260px_1fr]",
  "sidebar-240": "grid-cols-[minmax(0,240px)_minmax(0,1fr)]",
  "option-picker-row": "grid-cols-[4.5rem_1fr_5.5rem]",
} as const;

const layoutSelfAlignClasses = {
  auto: "self-auto",
  start: "self-start",
  center: "self-center",
  end: "self-end",
  stretch: "self-stretch",
} as const;
const layoutWhitespaceClasses = {
  normal: "whitespace-normal",
  nowrap: "whitespace-nowrap",
  pre: "whitespace-pre",
  "pre-wrap": "whitespace-pre-wrap",
  "pre-line": "whitespace-pre-line",
} as const;
const layoutOpacityClasses = {
  0: "opacity-0",
  10: "opacity-10",
  20: "opacity-20",
  30: "opacity-30",
  40: "opacity-40",
  45: "opacity-45",
  50: "opacity-50",
  60: "opacity-60",
  70: "opacity-70",
  75: "opacity-75",
  80: "opacity-80",
  90: "opacity-90",
  100: "opacity-100",
} as const;
const layoutPointerEventsClasses = {
  none: "pointer-events-none",
  auto: "pointer-events-auto",
} as const;
const layoutAnimationClasses = {
  pulse: "animate-pulse",
  spin: "animate-spin",
} as const;
const layoutHoverScaleClasses = {
  micro: "hover:scale-[1.01]",
  xs: "hover:scale-[1.03]",
  sm: "hover:scale-105",
  md: "hover:scale-110",
  lg: "hover:scale-125",
} as const;
const layoutHoverBorderColorClasses = {
  border: "hover:border-bpim-border",
  "line-strong": "hover:border-[#00B900]/50",
  primary: "hover:border-bpim-primary",
  "primary-soft": "hover:border-bpim-primary/40",
  "primary-muted": "hover:border-bpim-primary/50",
  "white-soft": "hover:border-white/30",
  text: "hover:border-bpim-text",
  "emerald-soft": "hover:border-emerald-400/50",
} as const;
const layoutDividerClasses = { x: "divide-x", y: "divide-y" } as const;
const layoutDividerColorClasses = {
  default: "divide-bpim-border",
  subtle: "divide-bpim-border/30",
} as const;
const layoutFocusRingClasses = {
  control: "focus-within:ring-2 focus-within:ring-blue-500",
} as const;
const layoutBackgroundGradientClasses = {
  surface: "bg-linear-to-r from-bpim-surface to-bpim-surface-2",
} as const;
const layoutNegativeMarginTopClasses = { "10": "-mt-10" } as const;
const layoutRadiusEndClasses = {
  sm: "rounded-r-sm",
  md: "rounded-r-md",
  lg: "rounded-r-lg",
  full: "rounded-r-full",
} as const;
const layoutRadiusTopClasses = {
  card: "rounded-t-xl",
  prominent: "rounded-t-2xl",
} as const;
const layoutRadiusBottomClasses = {
  card: "rounded-b-xl",
  prominent: "rounded-b-2xl",
} as const;
const layoutBorderWidthClasses = {
  default: "border",
  0: "border-0",
  2: "border-2",
  4: "border-4",
  8: "border-8",
} as const;
const layoutOverscrollClasses = {
  contain: "overscroll-contain",
  none: "overscroll-none",
  auto: "overscroll-auto",
} as const;
const layoutScrollbarDetailClasses = {
  thumbSoft: "scrollbar-thumb-white/10",
  trackTransparent: "scrollbar-track-transparent",
} as const;
const layoutAnimationRoleClasses = {
  rivalTrack: "rival-track",
  heroProgress: "va-hero-progress",
  heroSlide: "va-hero-slide",
} as const;
const layoutQueryBreakpoints = {
  sm: "@sm",
  md: "@md",
  lg: "@lg",
  xl: "@xl",
  "2xl": "@2xl",
  "3xl": "@3xl",
} as const;
type LayoutQueryBreakpoint = keyof typeof layoutQueryBreakpoints;
type LayoutQueryProps = {
  queryName?: "tendency";
  queryAt?: LayoutQueryBreakpoint;
  queryDirection?: "row" | "column";
  queryAlign?: LayoutAlign;
  queryColumns?: GridColumns;
  queryTemplateColumns?: keyof typeof layoutGridTemplateClasses;
  queryWidth?: LayoutDimension;
  queryPaddingX?: LayoutInset;
  queryDivide?: keyof typeof layoutDividerClasses;
  queryDivideColor?: keyof typeof layoutDividerColorClasses;
  queryBorderSide?: keyof typeof layoutBorderSideClasses;
  queryBorderTop?: "none" | "default";
  queryRadiusStart?: "prominent";
  queryRadiusTopEnd?: "none";
  containerName?: "tendency";
};
const layoutQueryBorderSideClasses = {
  all: "border",
  x: "border-x",
  y: "border-y",
  start: "border-l",
  end: "border-r",
  "y-end": "border-y border-r",
  "x-start": "border-x border-l",
  bottom: "border-b",
  top: "border-t",
} as const;

const responsiveLayoutGapClasses = {
  sm: {
    gap: {
      none: "sm:gap-0",
      micro: "sm:gap-0.5",
      xs: "sm:gap-1",
      sm: "sm:gap-1.5",
      md: "sm:gap-2",
      comfortable: "sm:gap-2.5",
      lg: "sm:gap-3",
      xl: "sm:gap-4",
      "2xl": "sm:gap-5",
      "3xl": "sm:gap-6",
      "4xl": "sm:gap-8",
      "5xl": "sm:gap-10",
      "6xl": "sm:gap-12",
      "7xl": "sm:gap-14",
      "8xl": "sm:gap-16",
    },
    gapX: {
      none: "sm:gap-x-0",
      micro: "sm:gap-x-0.5",
      xs: "sm:gap-x-1",
      sm: "sm:gap-x-1.5",
      md: "sm:gap-x-2",
      comfortable: "sm:gap-x-2.5",
      lg: "sm:gap-x-3",
      xl: "sm:gap-x-4",
      "2xl": "sm:gap-x-5",
      "3xl": "sm:gap-x-6",
      "4xl": "sm:gap-x-8",
      "5xl": "sm:gap-x-10",
      "6xl": "sm:gap-x-12",
      "7xl": "sm:gap-x-14",
      "8xl": "sm:gap-x-16",
    },
    gapY: {
      none: "sm:gap-y-0",
      micro: "sm:gap-y-0.5",
      xs: "sm:gap-y-1",
      sm: "sm:gap-y-1.5",
      md: "sm:gap-y-2",
      comfortable: "sm:gap-y-2.5",
      lg: "sm:gap-y-3",
      xl: "sm:gap-y-4",
      "2xl": "sm:gap-y-5",
      "3xl": "sm:gap-y-6",
      "4xl": "sm:gap-y-8",
      "5xl": "sm:gap-y-10",
      "6xl": "sm:gap-y-12",
      "7xl": "sm:gap-y-14",
      "8xl": "sm:gap-y-16",
    },
  },
  md: {
    gap: {
      none: "md:gap-0",
      micro: "md:gap-0.5",
      xs: "md:gap-1",
      sm: "md:gap-1.5",
      md: "md:gap-2",
      comfortable: "md:gap-2.5",
      lg: "md:gap-3",
      xl: "md:gap-4",
      "2xl": "md:gap-5",
      "3xl": "md:gap-6",
      "4xl": "md:gap-8",
      "5xl": "md:gap-10",
      "6xl": "md:gap-12",
      "7xl": "md:gap-14",
      "8xl": "md:gap-16",
    },
    gapX: {
      none: "md:gap-x-0",
      micro: "md:gap-x-0.5",
      xs: "md:gap-x-1",
      sm: "md:gap-x-1.5",
      md: "md:gap-x-2",
      comfortable: "md:gap-x-2.5",
      lg: "md:gap-x-3",
      xl: "md:gap-x-4",
      "2xl": "md:gap-x-5",
      "3xl": "md:gap-x-6",
      "4xl": "md:gap-x-8",
      "5xl": "md:gap-x-10",
      "6xl": "md:gap-x-12",
      "7xl": "md:gap-x-14",
      "8xl": "md:gap-x-16",
    },
    gapY: {
      none: "md:gap-y-0",
      micro: "md:gap-y-0.5",
      xs: "md:gap-y-1",
      sm: "md:gap-y-1.5",
      md: "md:gap-y-2",
      comfortable: "md:gap-y-2.5",
      lg: "md:gap-y-3",
      xl: "md:gap-y-4",
      "2xl": "md:gap-y-5",
      "3xl": "md:gap-y-6",
      "4xl": "md:gap-y-8",
      "5xl": "md:gap-y-10",
      "6xl": "md:gap-y-12",
      "7xl": "md:gap-y-14",
      "8xl": "md:gap-y-16",
    },
  },
  lg: {
    gap: {
      none: "lg:gap-0",
      micro: "lg:gap-0.5",
      xs: "lg:gap-1",
      sm: "lg:gap-1.5",
      md: "lg:gap-2",
      comfortable: "lg:gap-2.5",
      lg: "lg:gap-3",
      xl: "lg:gap-4",
      "2xl": "lg:gap-5",
      "3xl": "lg:gap-6",
      "4xl": "lg:gap-8",
      "5xl": "lg:gap-10",
      "6xl": "lg:gap-12",
      "7xl": "lg:gap-14",
      "8xl": "lg:gap-16",
    },
    gapX: {
      none: "lg:gap-x-0",
      micro: "lg:gap-x-0.5",
      xs: "lg:gap-x-1",
      sm: "lg:gap-x-1.5",
      md: "lg:gap-x-2",
      comfortable: "lg:gap-x-2.5",
      lg: "lg:gap-x-3",
      xl: "lg:gap-x-4",
      "2xl": "lg:gap-x-5",
      "3xl": "lg:gap-x-6",
      "4xl": "lg:gap-x-8",
      "5xl": "lg:gap-x-10",
      "6xl": "lg:gap-x-12",
      "7xl": "lg:gap-x-14",
      "8xl": "lg:gap-x-16",
    },
    gapY: {
      none: "lg:gap-y-0",
      micro: "lg:gap-y-0.5",
      xs: "lg:gap-y-1",
      sm: "lg:gap-y-1.5",
      md: "lg:gap-y-2",
      comfortable: "lg:gap-y-2.5",
      lg: "lg:gap-y-3",
      xl: "lg:gap-y-4",
      "2xl": "lg:gap-y-5",
      "3xl": "lg:gap-y-6",
      "4xl": "lg:gap-y-8",
      "5xl": "lg:gap-y-10",
      "6xl": "lg:gap-y-12",
      "7xl": "lg:gap-y-14",
      "8xl": "lg:gap-y-16",
    },
  },
  xl: {
    gap: {
      none: "xl:gap-0",
      micro: "xl:gap-0.5",
      xs: "xl:gap-1",
      sm: "xl:gap-1.5",
      md: "xl:gap-2",
      comfortable: "xl:gap-2.5",
      lg: "xl:gap-3",
      xl: "xl:gap-4",
      "2xl": "xl:gap-5",
      "3xl": "xl:gap-6",
      "4xl": "xl:gap-8",
      "5xl": "xl:gap-10",
      "6xl": "xl:gap-12",
      "7xl": "xl:gap-14",
      "8xl": "xl:gap-16",
    },
    gapX: {
      none: "xl:gap-x-0",
      micro: "xl:gap-x-0.5",
      xs: "xl:gap-x-1",
      sm: "xl:gap-x-1.5",
      md: "xl:gap-x-2",
      comfortable: "xl:gap-x-2.5",
      lg: "xl:gap-x-3",
      xl: "xl:gap-x-4",
      "2xl": "xl:gap-x-5",
      "3xl": "xl:gap-x-6",
      "4xl": "xl:gap-x-8",
      "5xl": "xl:gap-x-10",
      "6xl": "xl:gap-x-12",
      "7xl": "xl:gap-x-14",
      "8xl": "xl:gap-x-16",
    },
    gapY: {
      none: "xl:gap-y-0",
      micro: "xl:gap-y-0.5",
      xs: "xl:gap-y-1",
      sm: "xl:gap-y-1.5",
      md: "xl:gap-y-2",
      comfortable: "xl:gap-y-2.5",
      lg: "xl:gap-y-3",
      xl: "xl:gap-y-4",
      "2xl": "xl:gap-y-5",
      "3xl": "xl:gap-y-6",
      "4xl": "xl:gap-y-8",
      "5xl": "xl:gap-y-10",
      "6xl": "xl:gap-y-12",
      "7xl": "xl:gap-y-14",
      "8xl": "xl:gap-y-16",
    },
  },
  xxl: {
    gap: {
      none: "2xl:gap-0",
      micro: "2xl:gap-0.5",
      xs: "2xl:gap-1",
      sm: "2xl:gap-1.5",
      md: "2xl:gap-2",
      comfortable: "2xl:gap-2.5",
      lg: "2xl:gap-3",
      xl: "2xl:gap-4",
      "2xl": "2xl:gap-5",
      "3xl": "2xl:gap-6",
      "4xl": "2xl:gap-8",
      "5xl": "2xl:gap-10",
      "6xl": "2xl:gap-12",
      "7xl": "2xl:gap-14",
      "8xl": "2xl:gap-16",
    },
    gapX: {
      none: "2xl:gap-x-0",
      micro: "2xl:gap-x-0.5",
      xs: "2xl:gap-x-1",
      sm: "2xl:gap-x-1.5",
      md: "2xl:gap-x-2",
      comfortable: "2xl:gap-x-2.5",
      lg: "2xl:gap-x-3",
      xl: "2xl:gap-x-4",
      "2xl": "2xl:gap-x-5",
      "3xl": "2xl:gap-x-6",
      "4xl": "2xl:gap-x-8",
      "5xl": "2xl:gap-x-10",
      "6xl": "2xl:gap-x-12",
      "7xl": "2xl:gap-x-14",
      "8xl": "2xl:gap-x-16",
    },
    gapY: {
      none: "2xl:gap-y-0",
      micro: "2xl:gap-y-0.5",
      xs: "2xl:gap-y-1",
      sm: "2xl:gap-y-1.5",
      md: "2xl:gap-y-2",
      comfortable: "2xl:gap-y-2.5",
      lg: "2xl:gap-y-3",
      xl: "2xl:gap-y-4",
      "2xl": "2xl:gap-y-5",
      "3xl": "2xl:gap-y-6",
      "4xl": "2xl:gap-y-8",
      "5xl": "2xl:gap-y-10",
      "6xl": "2xl:gap-y-12",
      "7xl": "2xl:gap-y-14",
      "8xl": "2xl:gap-y-16",
    },
  },
} as const;

type GridColumns = keyof typeof gridColumnClasses;

const layoutAlignClasses = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  baseline: "items-baseline",
  stretch: "items-stretch",
} as const;

const layoutJustifyClasses = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
} as const;

const responsiveRowClasses = {
  sm: "sm:flex-row",
  md: "md:flex-row",
  lg: "lg:flex-row",
  xl: "xl:flex-row",
  xxl: "2xl:flex-row",
} as const;
const responsiveRowAlignClasses = {
  sm: {
    start: "sm:items-start",
    center: "sm:items-center",
    end: "sm:items-end",
    baseline: "sm:items-baseline",
    stretch: "sm:items-stretch",
  },
  md: {
    start: "md:items-start",
    center: "md:items-center",
    end: "md:items-end",
    baseline: "md:items-baseline",
    stretch: "md:items-stretch",
  },
  lg: {
    start: "lg:items-start",
    center: "lg:items-center",
    end: "lg:items-end",
    baseline: "lg:items-baseline",
    stretch: "lg:items-stretch",
  },
  xl: {
    start: "xl:items-start",
    center: "xl:items-center",
    end: "xl:items-end",
    baseline: "xl:items-baseline",
    stretch: "xl:items-stretch",
  },
  xxl: {
    start: "2xl:items-start",
    center: "2xl:items-center",
    end: "2xl:items-end",
    baseline: "2xl:items-baseline",
    stretch: "2xl:items-stretch",
  },
} as const;
const responsiveRowJustifyClasses = {
  sm: {
    start: "sm:justify-start",
    center: "sm:justify-center",
    end: "sm:justify-end",
    between: "sm:justify-between",
    around: "sm:justify-around",
    evenly: "sm:justify-evenly",
  },
  md: {
    start: "md:justify-start",
    center: "md:justify-center",
    end: "md:justify-end",
    between: "md:justify-between",
    around: "md:justify-around",
    evenly: "md:justify-evenly",
  },
  lg: {
    start: "lg:justify-start",
    center: "lg:justify-center",
    end: "lg:justify-end",
    between: "lg:justify-between",
    around: "lg:justify-around",
    evenly: "lg:justify-evenly",
  },
  xl: {
    start: "xl:justify-start",
    center: "xl:justify-center",
    end: "xl:justify-end",
    between: "xl:justify-between",
    around: "xl:justify-around",
    evenly: "xl:justify-evenly",
  },
  xxl: {
    start: "2xl:justify-start",
    center: "2xl:justify-center",
    end: "2xl:justify-end",
    between: "2xl:justify-between",
    around: "2xl:justify-around",
    evenly: "2xl:justify-evenly",
  },
} as const;
type LayoutBreakpoint = keyof typeof responsiveRowClasses;
type LayoutAlign = keyof typeof layoutAlignClasses;
type LayoutJustify = keyof typeof layoutJustifyClasses;
type ResponsiveLayoutGaps = Partial<
  Record<`${LayoutBreakpoint}${"Gap" | "GapX" | "GapY"}`, LayoutGap>
>;
type ResponsiveLayoutInsets = Partial<
  Record<
    `${LayoutBreakpoint}${"Padding" | "PaddingX" | "PaddingY" | "PaddingTop" | "PaddingBottom" | "PaddingLeft" | "PaddingRight" | "PaddingStart" | "PaddingEnd"}`,
    LayoutInset
  >
>;
type ResponsiveLayoutDimensions = Partial<
  Record<
    `${LayoutBreakpoint}${"Width" | "Height" | "MinWidth" | "MinHeight"}`,
    LayoutDimension
  >
>;
type ResponsiveLayoutMaxWidths = Partial<
  Record<`${LayoutBreakpoint}MaxWidth`, keyof typeof layoutMaxWidthClasses>
>;
type ResponsiveLayoutMaxHeights = Partial<
  Record<`${LayoutBreakpoint}MaxHeight`, keyof typeof layoutMaxHeightClasses>
>;
type ResponsiveLayoutDisplays = Partial<
  Record<`${LayoutBreakpoint}Display`, LayoutDisplay>
>;
type ResponsiveLayoutOverflows = Partial<
  Record<
    `${LayoutBreakpoint}${"Overflow" | "OverflowX" | "OverflowY"}`,
    LayoutOverflow
  >
>;
type ResponsiveLayoutAlignments = Partial<
  Record<`${LayoutBreakpoint}Align`, LayoutAlign>
>;
type ResponsiveLayoutJustifications = Partial<
  Record<`${LayoutBreakpoint}Justify`, LayoutJustify>
>;
type ResponsiveGridTemplates = Partial<
  Record<
    `${LayoutBreakpoint}TemplateColumns`,
    keyof typeof layoutGridTemplateClasses
  >
>;
type ResponsiveGridColumns = Partial<
  Record<`${LayoutBreakpoint}Columns`, GridColumns>
>;
type ResponsiveGridSpans = Partial<
  Record<`${LayoutBreakpoint}ColumnSpan`, number>
>;
type ResponsiveTextSizes = Partial<
  Record<`${LayoutBreakpoint}TextSize`, TextSize>
>;
type ResponsiveTextAligns = Partial<
  Record<`${LayoutBreakpoint}TextAlign`, keyof typeof layoutTextAlignClasses>
>;
type ResponsiveLayoutMargins = Partial<
  Record<
    `${LayoutBreakpoint}${"MarginTop" | "MarginBottom" | "MarginLeft" | "MarginRight" | "MarginX" | "MarginY"}`,
    LayoutGap | "auto"
  >
>;

function getResponsiveDimensionClasses(
  props: ResponsiveLayoutDimensions &
    ResponsiveLayoutMaxWidths &
    ResponsiveLayoutMaxHeights,
) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).flatMap(
    (breakpoint) => {
      const width = props[`${breakpoint}Width`];
      const height = props[`${breakpoint}Height`];
      const minWidth = props[`${breakpoint}MinWidth`];
      const minHeight = props[`${breakpoint}MinHeight`];
      const maxWidth = props[`${breakpoint}MaxWidth`];
      const maxHeight = props[`${breakpoint}MaxHeight`];
      return [
        width && `${breakpoint}:w-${layoutDimensionClasses[width]}`,
        height && `${breakpoint}:h-${layoutDimensionClasses[height]}`,
        minWidth && `${breakpoint}:min-w-${layoutDimensionClasses[minWidth]}`,
        minHeight && `${breakpoint}:min-h-${layoutDimensionClasses[minHeight]}`,
        maxWidth && `${breakpoint}:${layoutMaxWidthClasses[maxWidth]}`,
        maxHeight && `${breakpoint}:${layoutMaxHeightClasses[maxHeight]}`,
      ];
    },
  );
}

function getResponsiveInsetClasses(props: ResponsiveLayoutInsets) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).flatMap(
    (breakpoint) => {
      const padding = props[`${breakpoint}Padding`];
      const paddingX = props[`${breakpoint}PaddingX`];
      const paddingY = props[`${breakpoint}PaddingY`];
      const paddingTop = props[`${breakpoint}PaddingTop`];
      const paddingBottom = props[`${breakpoint}PaddingBottom`];
      const paddingLeft = props[`${breakpoint}PaddingLeft`];
      const paddingRight = props[`${breakpoint}PaddingRight`];
      const paddingStart = props[`${breakpoint}PaddingStart`];
      const paddingEnd = props[`${breakpoint}PaddingEnd`];
      const prefix = responsiveRowClasses[breakpoint].split(":")[0];
      return [
        padding && `${prefix}:${layoutInsetClasses[padding]}`,
        paddingX && `${prefix}:${layoutInsetXClasses[paddingX]}`,
        paddingY && `${prefix}:${layoutInsetYClasses[paddingY]}`,
        paddingTop &&
          `${prefix}:${layoutInsetClasses[paddingTop].replace("p-", "pt-")}`,
        paddingBottom &&
          `${prefix}:${layoutInsetClasses[paddingBottom].replace("p-", "pb-")}`,
        paddingLeft &&
          `${prefix}:${layoutInsetClasses[paddingLeft].replace("p-", "pl-")}`,
        paddingRight &&
          `${prefix}:${layoutInsetClasses[paddingRight].replace("p-", "pr-")}`,
        paddingStart &&
          `${prefix}:${layoutInsetClasses[paddingStart].replace("p-", "ps-")}`,
        paddingEnd &&
          `${prefix}:${layoutInsetClasses[paddingEnd].replace("p-", "pe-")}`,
      ];
    },
  );
}

function getResponsiveDisplayClasses(props: ResponsiveLayoutDisplays) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).map(
    (breakpoint) => {
      const display = props[`${breakpoint}Display`];
      return (
        display &&
        `${responsiveRowClasses[breakpoint].split(":")[0]}:${layoutDisplayClasses[display]}`
      );
    },
  );
}

function getResponsiveAlignmentClasses(
  alignProps: ResponsiveLayoutAlignments,
  justifyProps: ResponsiveLayoutJustifications,
) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).flatMap(
    (breakpoint) => [
      alignProps[`${breakpoint}Align`] &&
        responsiveRowAlignClasses[breakpoint][
          alignProps[`${breakpoint}Align`]!
        ],
      justifyProps[`${breakpoint}Justify`] &&
        responsiveRowJustifyClasses[breakpoint][
          justifyProps[`${breakpoint}Justify`]!
        ],
    ],
  );
}

function getResponsiveGridTemplateClasses(props: ResponsiveGridTemplates) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).map(
    (breakpoint) => {
      const template = props[`${breakpoint}TemplateColumns`];
      return (
        template &&
        `${responsiveRowClasses[breakpoint].split(":")[0]}:${layoutGridTemplateClasses[template]}`
      );
    },
  );
}

function getResponsiveGridColumnClasses(props: ResponsiveGridColumns) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).map(
    (breakpoint) => {
      const columns = props[`${breakpoint}Columns`];
      const responsiveBreakpoint = breakpoint === "xxl" ? "2xl" : breakpoint;
      return (
        columns && responsiveGridColumnClasses[responsiveBreakpoint][columns]
      );
    },
  );
}

function getResponsiveGridSpanClasses(props: ResponsiveGridSpans) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).map(
    (breakpoint) => {
      const span = props[`${breakpoint}ColumnSpan`];
      const prefix = responsiveRowClasses[breakpoint].split(":")[0];
      return span && `${prefix}:col-span-${span}`;
    },
  );
}

function getResponsiveTextSizeClasses(props: ResponsiveTextSizes) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).map(
    (breakpoint) => {
      const size = props[`${breakpoint}TextSize`];
      return (
        size &&
        `${responsiveRowClasses[breakpoint].split(":")[0]}:${TEXT_SIZE_CLASSES[size]}`
      );
    },
  );
}

function getResponsiveTextAlignClasses(props: ResponsiveTextAligns) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).map(
    (breakpoint) => {
      const align = props[`${breakpoint}TextAlign`];
      return (
        align &&
        `${responsiveRowClasses[breakpoint].split(":")[0]}:${layoutTextAlignClasses[align]}`
      );
    },
  );
}

function getResponsiveOverflowClasses(props: ResponsiveLayoutOverflows) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).flatMap(
    (breakpoint) => {
      const prefix = responsiveRowClasses[breakpoint].split(":")[0];
      const overflow = props[`${breakpoint}Overflow`];
      const overflowX = props[`${breakpoint}OverflowX`];
      const overflowY = props[`${breakpoint}OverflowY`];
      return [
        overflow && `${prefix}:overflow-${layoutOverflowClasses[overflow]}`,
        overflowX && `${prefix}:overflow-x-${layoutOverflowClasses[overflowX]}`,
        overflowY && `${prefix}:overflow-y-${layoutOverflowClasses[overflowY]}`,
      ];
    },
  );
}

function getResponsiveMarginClasses(props: ResponsiveLayoutMargins) {
  return (Object.keys(responsiveRowClasses) as LayoutBreakpoint[]).flatMap(
    (breakpoint) => {
      const prefix = responsiveRowClasses[breakpoint].split(":")[0];
      return (["Top", "Bottom", "Left", "Right", "X", "Y"] as const).map(
        (side) => {
          const value = props[`${breakpoint}Margin${side}`];
          if (!value) return undefined;
          const axis = (
            {
              Top: "t",
              Bottom: "b",
              Left: "l",
              Right: "r",
              X: "x",
              Y: "y",
            } as const
          )[side];
          if (value === "auto") return `${prefix}:m${axis}-auto`;
          const base = layoutMarginClasses[value];
          return `${prefix}:${base.replace("mt-", `m${axis}-`)}`;
        },
      );
    },
  );
}

function omitResponsiveLayoutProps(props: object) {
  return Object.fromEntries(
    Object.entries(props).filter(
      ([key]) =>
        !/^(sm|md|lg|xl|xxl)(Gap|GapX|GapY|Padding.*|Width|Height|MinWidth|MinHeight|MaxWidth|MaxHeight|Display|Overflow|OverflowX|OverflowY|Align|Justify|TemplateColumns|Columns|ColumnSpan|TextSize|TextAlign|MarginTop|MarginBottom|MarginLeft|MarginRight|MarginX|MarginY)$/.test(
          key,
        ) &&
        ![
          "display",
          "templateColumns",
          "columns",
          "columnSpan",
          "paddingStart",
          "paddingEnd",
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
          "wrap",
          "overlapY",
          "backgroundGradient",
          "marginX",
          "marginY",
          "radiusEnd",
          "radiusTop",
          "radiusBottom",
          "borderWidth",
          "borderTopWidth",
          "borderBottomWidth",
          "borderStartWidth",
          "borderEndWidth",
          "overscroll",
          "scrollbarThumb",
          "scrollbarTrack",
          "animationRole",
          "groupHoverScale",
          "lastChildBorderBottom",
          "lastChildMarginBottom",
          "negativeMarginTop",
          "elementPreviewHost",
          "shrink",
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
        ].includes(key),
    ),
  );
}

export type LayoutProps = ComponentProps<"div"> &
  LayoutQueryProps &
  ResponsiveLayoutGaps &
  ResponsiveLayoutInsets &
  ResponsiveLayoutDimensions &
  ResponsiveLayoutMaxWidths &
  ResponsiveLayoutMaxHeights &
  ResponsiveLayoutDisplays &
  ResponsiveLayoutOverflows &
  ResponsiveLayoutAlignments &
  ResponsiveLayoutJustifications &
  ResponsiveGridTemplates &
  ResponsiveGridColumns &
  ResponsiveGridSpans &
  ResponsiveTextSizes &
  ResponsiveTextAligns &
  ResponsiveLayoutMargins & {
    gap?: LayoutGap;
    gapX?: LayoutGap;
    gapY?: LayoutGap;
    align?: LayoutAlign;
    justify?: LayoutJustify;
    padding?: LayoutInset;
    paddingX?: LayoutInset;
    paddingY?: LayoutInset;
    paddingTop?: LayoutInset;
    paddingBottom?: LayoutInset;
    paddingLeft?: LayoutInset;
    paddingRight?: LayoutInset;
    paddingStart?: LayoutInset;
    paddingEnd?: LayoutInset;
    surface?: keyof typeof layoutSurfaceClasses;
    radius?: keyof typeof layoutRadiusClasses;
    border?: keyof typeof layoutBorderClasses;
    maxWidth?: keyof typeof layoutMaxWidthClasses;
    marginTop?: LayoutGap;
    marginBottom?: LayoutGap;
    marginLeft?: LayoutGap | "auto";
    marginRight?: LayoutGap | "auto";
    centered?: boolean;
    textAlign?: keyof typeof layoutTextAlignClasses;
    textSize?: TextSize;
    textWeight?: TextWeight;
    foreground?: TextColor;
    textLeading?: TextLeading;
    textTracking?: TextTracking;
    textFamily?: TextFamily;
    textTransform?: TextTransform;
    fullWidth?: boolean;
    minWidth?: keyof typeof layoutMinWidthClasses;
    minHeight?: keyof typeof layoutMinHeightClasses;
    width?: LayoutDimension;
    height?: LayoutDimension;
    maxHeight?: LayoutMaxHeight;
    overflow?: LayoutOverflow;
    overflowX?: LayoutOverflow;
    overflowY?: LayoutOverflow;
    position?: LayoutPosition;
    display?: LayoutDisplay;
    background?: keyof typeof layoutBackgroundClasses;
    hoverBackground?: keyof typeof layoutHoverBackgroundClasses;
    borderColor?: keyof typeof layoutBorderColorClasses;
    borderSide?: keyof typeof layoutBorderSideClasses;
    borderStyle?: keyof typeof layoutBorderStyleClasses;
    shadow?: keyof typeof layoutShadowClasses;
    backdropBlur?: keyof typeof layoutBackdropBlurClasses;
    zIndex?: keyof typeof layoutZIndexClasses;
    inset?: LayoutOffset;
    top?: LayoutOffset;
    right?: LayoutOffset;
    bottom?: LayoutOffset;
    left?: LayoutOffset;
    cursor?: keyof typeof layoutCursorClasses;
    transition?: keyof typeof layoutTransitionClasses;
    scrollbar?: keyof typeof layoutScrollbarClasses;
    group?: boolean;
    grow?: boolean;
    noShrink?: boolean;
    shrink?: boolean;
    templateColumns?: keyof typeof layoutGridTemplateClasses;
    self?: keyof typeof layoutSelfAlignClasses;
    opacity?: keyof typeof layoutOpacityClasses;
    pointerEvents?: keyof typeof layoutPointerEventsClasses;
    animation?: keyof typeof layoutAnimationClasses;
    hoverScale?: keyof typeof layoutHoverScaleClasses;
    hoverBorderColor?: keyof typeof layoutHoverBorderColorClasses;
    divide?: keyof typeof layoutDividerClasses;
    divideColor?: keyof typeof layoutDividerColorClasses;
    focusWithinRing?: keyof typeof layoutFocusRingClasses;
    whitespace?: keyof typeof layoutWhitespaceClasses;
    tabularNumbers?: boolean;
    wrap?: boolean;
    columns?: GridColumns;
    overlapY?: "px";
    backgroundGradient?: keyof typeof layoutBackgroundGradientClasses;
    marginX?: LayoutGap | "auto";
    marginY?: LayoutGap;
    radiusEnd?: keyof typeof layoutRadiusEndClasses;
    radiusTop?: keyof typeof layoutRadiusTopClasses;
    radiusBottom?: keyof typeof layoutRadiusBottomClasses;
    borderWidth?: keyof typeof layoutBorderWidthClasses;
    overscroll?: keyof typeof layoutOverscrollClasses;
    scrollbarDetail?: keyof typeof layoutScrollbarDetailClasses;
    scrollbarThumb?: "white-soft";
    scrollbarTrack?: "transparent";
    animationRole?: keyof typeof layoutAnimationRoleClasses;
    groupHoverScale?: keyof typeof layoutHoverScaleClasses;
    columnSpan?: number;
    lastChildBorderBottom?: "none";
    lastChildMarginBottom?: "none";
    negativeMarginTop?: keyof typeof layoutNegativeMarginTopClasses;
    direction?: "row" | "column";
    elementPreviewHost?: boolean;
    borderTopWidth?: 2;
    borderBottomWidth?: 2;
    borderStartWidth?: 2;
    borderEndWidth?: 2;
  };

export const LAYOUT_STYLE_PROP_NAMES = new Set([
  "gap",
  "gapX",
  "gapY",
  "align",
  "justify",
  "padding",
  "paddingX",
  "paddingY",
  "paddingTop",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
  "paddingStart",
  "paddingEnd",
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
  "templateColumns",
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
  "wrap",
  "columns",
  "overlapY",
  "backgroundGradient",
  "marginX",
  "marginY",
  "radiusEnd",
  "radiusTop",
  "radiusBottom",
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
  "direction",
  "elementPreviewHost",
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
]);
for (const breakpoint of ["sm", "md", "lg", "xl", "xxl"]) {
  for (const style of [
    "Gap",
    "GapX",
    "GapY",
    "Padding",
    "PaddingX",
    "PaddingY",
    "PaddingTop",
    "PaddingBottom",
    "PaddingLeft",
    "PaddingRight",
    "PaddingStart",
    "PaddingEnd",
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
    LAYOUT_STYLE_PROP_NAMES.add(`${breakpoint}${style}`);
}

export function splitLayoutProps(props: object) {
  const layoutProps = Object.fromEntries(
    Object.entries(props).filter(([key]) => LAYOUT_STYLE_PROP_NAMES.has(key)),
  );
  const elementProps = Object.fromEntries(
    Object.entries(props).filter(([key]) => !LAYOUT_STYLE_PROP_NAMES.has(key)),
  );
  return { layoutProps: layoutProps as Partial<LayoutProps>, elementProps };
}

export function getLayoutResponsiveClasses(props: Partial<LayoutProps>) {
  return cn(
    getResponsiveGapClasses(props),
    getResponsiveInsetClasses(props),
    getResponsiveDimensionClasses(props),
    getResponsiveDisplayClasses(props),
    getResponsiveOverflowClasses(props),
    getResponsiveAlignmentClasses(props, props),
    getResponsiveGridTemplateClasses(props),
    getResponsiveTextSizeClasses(props),
    getResponsiveTextAlignClasses(props),
    getResponsiveMarginClasses(props),
  );
}

export function getLayoutExtendedClasses(props: Partial<LayoutProps>) {
  const queryPrefix = props.queryAt
    ? `${layoutQueryBreakpoints[props.queryAt]}${props.queryName ? `/${props.queryName}` : ""}:`
    : undefined;
  return cn(
    props.display && layoutDisplayClasses[props.display],
    props.direction === "column" && "flex-col",
    props.direction === "row" && "flex-row",
    props.templateColumns && layoutGridTemplateClasses[props.templateColumns],
    props.columns && gridColumnClasses[props.columns],
    getResponsiveGridColumnClasses(props),
    getResponsiveGridSpanClasses(props),
    props.self && layoutSelfAlignClasses[props.self],
    props.opacity !== undefined && layoutOpacityClasses[props.opacity],
    props.pointerEvents && layoutPointerEventsClasses[props.pointerEvents],
    props.animation && layoutAnimationClasses[props.animation],
    props.hoverScale && layoutHoverScaleClasses[props.hoverScale],
    props.hoverBorderColor &&
      layoutHoverBorderColorClasses[props.hoverBorderColor],
    props.divide && layoutDividerClasses[props.divide],
    props.divideColor && layoutDividerColorClasses[props.divideColor],
    props.focusWithinRing && layoutFocusRingClasses[props.focusWithinRing],
    props.whitespace && layoutWhitespaceClasses[props.whitespace],
    props.tabularNumbers && "tabular-nums",
    props.wrap && "flex-wrap",
    props.overlapY === "px" && "-space-y-px",
    props.backgroundGradient &&
      layoutBackgroundGradientClasses[props.backgroundGradient],
    props.marginX === "auto"
      ? "mx-auto"
      : props.marginX &&
          layoutMarginClasses[props.marginX].replace("mt-", "mx-"),
    props.marginY && layoutMarginClasses[props.marginY].replace("mt-", "my-"),
    props.paddingStart &&
      layoutInsetClasses[props.paddingStart].replace("p-", "ps-"),
    props.paddingEnd &&
      layoutInsetClasses[props.paddingEnd].replace("p-", "pe-"),
    props.radiusEnd && layoutRadiusEndClasses[props.radiusEnd],
    props.radiusTop && layoutRadiusTopClasses[props.radiusTop],
    props.radiusBottom && layoutRadiusBottomClasses[props.radiusBottom],
    props.borderWidth && layoutBorderWidthClasses[props.borderWidth],
    props.borderTopWidth === 2 && "border-t-2",
    props.borderBottomWidth === 2 && "border-b-2",
    props.borderStartWidth === 2 && "border-l-2",
    props.borderEndWidth === 2 && "border-r-2",
    props.overscroll && layoutOverscrollClasses[props.overscroll],
    props.scrollbarThumb && layoutScrollbarDetailClasses.thumbSoft,
    props.scrollbarTrack && layoutScrollbarDetailClasses.trackTransparent,
    props.animationRole && layoutAnimationRoleClasses[props.animationRole],
    props.groupHoverScale &&
      `group-hover:${layoutHoverScaleClasses[props.groupHoverScale].replace("hover:", "")}`,
    props.columnSpan && `col-span-${props.columnSpan}`,
    props.lastChildBorderBottom === "none" && "last:border-b-0",
    props.lastChildMarginBottom === "none" && "last:mb-0",
    props.negativeMarginTop &&
      layoutNegativeMarginTopClasses[props.negativeMarginTop],
    props.elementPreviewHost && "element-preview-host",
    props.shrink && "shrink",
    props.containerName && `@container/${props.containerName}`,
    queryPrefix &&
      props.queryDirection &&
      `${queryPrefix}flex-${props.queryDirection}`,
    queryPrefix &&
      props.queryAlign &&
      `${queryPrefix}${layoutAlignClasses[props.queryAlign]}`,
    queryPrefix &&
      props.queryColumns &&
      `${queryPrefix}grid-cols-${props.queryColumns}`,
    queryPrefix &&
      props.queryTemplateColumns &&
      `${queryPrefix}${layoutGridTemplateClasses[props.queryTemplateColumns]}`,
    queryPrefix &&
      props.queryWidth &&
      `${queryPrefix}w-${layoutDimensionClasses[props.queryWidth]}`,
    queryPrefix &&
      props.queryPaddingX &&
      `${queryPrefix}${layoutInsetXClasses[props.queryPaddingX]}`,
    queryPrefix &&
      props.queryDivide &&
      `${queryPrefix}${layoutDividerClasses[props.queryDivide]}`,
    queryPrefix &&
      props.queryDivideColor &&
      `${queryPrefix}${layoutDividerColorClasses[props.queryDivideColor]}`,
    queryPrefix &&
      props.queryBorderSide &&
      `${queryPrefix}${layoutQueryBorderSideClasses[props.queryBorderSide]}`,
    queryPrefix &&
      props.queryBorderTop === "none" &&
      `${queryPrefix}border-t-0`,
    queryPrefix &&
      props.queryRadiusStart === "prominent" &&
      `${queryPrefix}rounded-l-2xl`,
    queryPrefix &&
      props.queryRadiusTopEnd === "none" &&
      `${queryPrefix}rounded-tr-none`,
  );
}

const layoutBleedXClasses = {
  none: "mx-0 px-0",
  micro: "-mx-0.5 px-0.5",
  xs: "-mx-1 px-1",
  sm: "-mx-1.5 px-1.5",
  md: "-mx-2 px-2",
  comfortable: "-mx-2.5 px-2.5",
  lg: "-mx-3 px-3",
  xl: "-mx-4 px-4",
  "2xl": "-mx-5 px-5",
  "3xl": "-mx-6 px-6",
  "4xl": "-mx-8 px-8",
  "5xl": "-mx-10 px-10",
  "6xl": "-mx-12 px-12",
  "7xl": "-mx-14 px-14",
  "8xl": "-mx-16 px-16",
} as const;

function getGapClasses(
  gap: LayoutGap | undefined,
  gapX: LayoutGap | undefined,
  gapY: LayoutGap | undefined,
) {
  const hasAxisGap = gapX !== undefined || gapY !== undefined;
  return cn(
    gap ? layoutGapClasses[gap] : hasAxisGap ? undefined : layoutGapClasses.md,
    gapX && layoutGapXClasses[gapX],
    gapY && layoutGapYClasses[gapY],
  );
}

function getResponsiveGapClasses(props: ResponsiveLayoutGaps) {
  return (
    Object.keys(responsiveLayoutGapClasses) as LayoutBreakpoint[]
  ).flatMap((breakpoint) => {
    const gap = props[`${breakpoint}Gap`];
    const gapX = props[`${breakpoint}GapX`];
    const gapY = props[`${breakpoint}GapY`];
    return [
      gap && responsiveLayoutGapClasses[breakpoint].gap[gap],
      gapX && responsiveLayoutGapClasses[breakpoint].gapX[gapX],
      gapY && responsiveLayoutGapClasses[breakpoint].gapY[gapY],
    ];
  });
}

export type LayoutStyleProps = Pick<
  LayoutProps,
  | "padding"
  | "paddingX"
  | "paddingY"
  | "paddingTop"
  | "paddingBottom"
  | "paddingLeft"
  | "paddingRight"
  | "surface"
  | "radius"
  | "border"
  | "maxWidth"
  | "marginTop"
  | "marginBottom"
  | "marginLeft"
  | "marginRight"
  | "centered"
  | "textAlign"
  | "textSize"
  | "textWeight"
  | "foreground"
  | "textLeading"
  | "textTracking"
  | "textFamily"
  | "textTransform"
  | "fullWidth"
  | "minWidth"
  | "minHeight"
  | "width"
  | "height"
  | "maxHeight"
  | "overflow"
  | "overflowX"
  | "overflowY"
  | "position"
  | "display"
  | "background"
  | "hoverBackground"
  | "borderColor"
  | "borderSide"
  | "borderStyle"
  | "shadow"
  | "backdropBlur"
  | "zIndex"
  | "inset"
  | "top"
  | "right"
  | "bottom"
  | "left"
  | "cursor"
  | "transition"
  | "scrollbar"
  | "group"
  | "grow"
  | "noShrink"
>;

export function getLayoutStyleClasses({
  padding,
  paddingX,
  paddingY,
  paddingTop,
  paddingBottom,
  paddingLeft,
  paddingRight,
  surface,
  radius,
  border,
  maxWidth,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  centered,
  textAlign,
  textSize,
  textWeight,
  foreground,
  textLeading,
  textTracking,
  textFamily,
  textTransform,
  fullWidth,
  minWidth,
  minHeight,
  width,
  height,
  maxHeight,
  overflow,
  overflowX,
  overflowY,
  position,
  display,
  background,
  hoverBackground,
  borderColor,
  borderSide,
  borderStyle,
  shadow,
  backdropBlur,
  zIndex,
  inset,
  top,
  right,
  bottom,
  left,
  cursor,
  transition,
  scrollbar,
  group,
  grow,
  noShrink,
}: LayoutStyleProps) {
  return cn(
    padding && layoutInsetClasses[padding],
    paddingX && layoutInsetXClasses[paddingX],
    paddingY && layoutInsetYClasses[paddingY],
    paddingTop && layoutInsetClasses[paddingTop].replace("p-", "pt-"),
    paddingBottom && layoutInsetClasses[paddingBottom].replace("p-", "pb-"),
    paddingLeft && layoutInsetClasses[paddingLeft].replace("p-", "pl-"),
    paddingRight && layoutInsetClasses[paddingRight].replace("p-", "pr-"),
    surface && layoutSurfaceClasses[surface],
    background && layoutBackgroundClasses[background],
    hoverBackground && layoutHoverBackgroundClasses[hoverBackground],
    radius && layoutRadiusClasses[radius],
    border &&
      (borderSide && borderSide !== "all" && border !== "none"
        ? layoutBorderClasses[border].replace(/^border(?:-2)? /, "")
        : layoutBorderClasses[border]),
    borderColor && layoutBorderColorClasses[borderColor],
    borderSide &&
      (border === "strong" && borderSide !== "all"
        ? layoutBorderSideClasses[borderSide]
            .split(" ")
            .map((side) => `${side}-2`)
            .join(" ")
        : layoutBorderSideClasses[borderSide]),
    borderStyle && layoutBorderStyleClasses[borderStyle],
    shadow && layoutShadowClasses[shadow],
    backdropBlur && layoutBackdropBlurClasses[backdropBlur],
    maxWidth && layoutMaxWidthClasses[maxWidth],
    marginTop && layoutMarginClasses[marginTop],
    marginBottom && layoutMarginBottomClasses[marginBottom],
    marginLeft &&
      (marginLeft === "auto"
        ? "ml-auto"
        : layoutMarginClasses[marginLeft].replace("mt-", "ml-")),
    marginRight &&
      (marginRight === "auto"
        ? "mr-auto"
        : layoutMarginClasses[marginRight].replace("mt-", "mr-")),
    centered && "mx-auto",
    textAlign && layoutTextAlignClasses[textAlign],
    textSize && TEXT_SIZE_CLASSES[textSize],
    textWeight && TEXT_WEIGHT_CLASSES[textWeight],
    foreground && TEXT_COLOR_CLASSES[foreground],
    textLeading && layoutTextLeadingClasses[textLeading],
    textTracking && layoutTextTrackingClasses[textTracking],
    textFamily === "mono" && "font-mono",
    textTransform && layoutTextTransformClasses[textTransform],
    fullWidth && "w-full",
    minWidth && layoutMinWidthClasses[minWidth],
    minHeight && layoutMinHeightClasses[minHeight],
    width && `w-${layoutDimensionClasses[width]}`,
    height && `h-${layoutDimensionClasses[height]}`,
    maxHeight && layoutMaxHeightClasses[maxHeight],
    overflow && `overflow-${layoutOverflowClasses[overflow]}`,
    overflowX && `overflow-x-${layoutOverflowClasses[overflowX]}`,
    overflowY && `overflow-y-${layoutOverflowClasses[overflowY]}`,
    position && layoutPositionClasses[position],
    display && layoutDisplayClasses[display],
    zIndex !== undefined && layoutZIndexClasses[zIndex],
    inset && `inset-${layoutOffsetClasses[inset]}`,
    top && `top-${layoutOffsetClasses[top]}`,
    right && `right-${layoutOffsetClasses[right]}`,
    bottom && `bottom-${layoutOffsetClasses[bottom]}`,
    left && `left-${layoutOffsetClasses[left]}`,
    cursor && layoutCursorClasses[cursor],
    transition && layoutTransitionClasses[transition],
    scrollbar && layoutScrollbarClasses[scrollbar],
    group && "group",
    grow && "flex-1",
    noShrink && "shrink-0",
  );
}

type StackProps = LayoutProps & {
  as?: "div" | "form" | "p" | "section" | "article";
  asChild?: boolean;
  scrollable?: boolean;
  bleedX?: LayoutGap;
  rowAt?: LayoutBreakpoint;
  rowAlign?: LayoutAlign;
  rowJustify?: LayoutJustify;
};

export function Stack({
  as,
  asChild = false,
  gap,
  gapX,
  gapY,
  smGap,
  smGapX,
  smGapY,
  mdGap,
  mdGapX,
  mdGapY,
  lgGap,
  lgGapX,
  lgGapY,
  xlGap,
  xlGapX,
  xlGapY,
  xxlGap,
  xxlGapX,
  xxlGapY,
  align,
  justify,
  rowAt,
  rowAlign,
  rowJustify,
  className,
  scrollable,
  bleedX,
  padding,
  paddingX,
  paddingY,
  paddingTop,
  paddingBottom,
  paddingLeft,
  paddingRight,
  surface,
  radius,
  border,
  maxWidth,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  centered,
  textAlign,
  textSize,
  textWeight,
  foreground,
  textLeading,
  textTracking,
  textFamily,
  textTransform,
  fullWidth,
  minWidth,
  minHeight,
  width,
  height,
  maxHeight,
  overflow,
  overflowX,
  overflowY,
  position,
  background,
  hoverBackground,
  borderColor,
  borderSide,
  borderStyle,
  shadow,
  backdropBlur,
  zIndex,
  inset,
  top,
  right,
  bottom,
  left,
  cursor,
  transition,
  scrollbar,
  group,
  grow,
  noShrink,
  ...props
}: StackProps) {
  const Component: ElementType = asChild ? Slot.Root : (as ?? "div");
  const domProps = omitResponsiveLayoutProps(props);
  return createElement(Component, {
    ...domProps,
    className: cn(
      "flex flex-col",
      getGapClasses(gap, gapX, gapY),
      getResponsiveGapClasses({
        smGap,
        smGapX,
        smGapY,
        mdGap,
        mdGapX,
        mdGapY,
        lgGap,
        lgGapX,
        lgGapY,
        xlGap,
        xlGapX,
        xlGapY,
        xxlGap,
        xxlGapX,
        xxlGapY,
      }),
      getResponsiveInsetClasses(props),
      getResponsiveDimensionClasses(props),
      getResponsiveDisplayClasses(props),
      getResponsiveOverflowClasses(props),
      getResponsiveAlignmentClasses(props, props),
      getResponsiveGridTemplateClasses(props),
      getResponsiveTextSizeClasses(props),
      getResponsiveTextAlignClasses(props),
      getResponsiveMarginClasses(props),
      getLayoutExtendedClasses(props),
      getLayoutStyleClasses({
        padding,
        paddingX,
        paddingY,
        paddingTop,
        paddingBottom,
        paddingLeft,
        paddingRight,
        surface,
        radius,
        border,
        maxWidth,
        marginTop,
        marginBottom,
        marginLeft,
        marginRight,
        centered,
        textAlign,
        textSize,
        textWeight,
        foreground,
        textLeading,
        textTracking,
        textFamily,
        textTransform,
        fullWidth,
        minWidth,
        minHeight,
        width,
        height,
        maxHeight,
        overflow,
        overflowX,
        overflowY,
        position,
        background,
        hoverBackground,
        borderColor,
        borderSide,
        borderStyle,
        shadow,
        backdropBlur,
        zIndex,
        inset,
        top,
        right,
        bottom,
        left,
        cursor,
        transition,
        scrollbar,
        group,
        grow,
        noShrink,
      }),
      align && layoutAlignClasses[align],
      justify && layoutJustifyClasses[justify],
      rowAt && responsiveRowClasses[rowAt],
      rowAt && rowAlign && responsiveRowAlignClasses[rowAt][rowAlign],
      rowAt && rowJustify && responsiveRowJustifyClasses[rowAt][rowJustify],
      scrollable && "min-h-0 overflow-y-auto",
      bleedX && layoutBleedXClasses[bleedX],
      className,
    ),
  });
}

export function Inline({
  gap,
  gapX,
  gapY,
  smGap,
  smGapX,
  smGapY,
  mdGap,
  mdGapX,
  mdGapY,
  lgGap,
  lgGapX,
  lgGapY,
  xlGap,
  xlGapX,
  xlGapY,
  xxlGap,
  xxlGapX,
  xxlGapY,
  align,
  justify,
  className,
  wrap = false,
  inline = false,
  asChild = false,
  padding,
  paddingX,
  paddingY,
  paddingTop,
  paddingBottom,
  paddingLeft,
  paddingRight,
  surface,
  radius,
  border,
  maxWidth,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  centered,
  textAlign,
  textSize,
  textWeight,
  foreground,
  textLeading,
  textTracking,
  textFamily,
  textTransform,
  fullWidth,
  minWidth,
  minHeight,
  width,
  height,
  maxHeight,
  overflow,
  overflowX,
  overflowY,
  position,
  background,
  hoverBackground,
  borderColor,
  borderSide,
  borderStyle,
  shadow,
  backdropBlur,
  zIndex,
  inset,
  top,
  right,
  bottom,
  left,
  cursor,
  transition,
  scrollbar,
  group,
  grow,
  noShrink,
  ...props
}: LayoutProps & { wrap?: boolean; inline?: boolean; asChild?: boolean }) {
  const domProps = omitResponsiveLayoutProps(props);
  return createElement(asChild ? Slot.Root : "div", {
    ...domProps,
    className: cn(
      inline ? "inline-flex" : "flex",
      "items-center",
      wrap && "flex-wrap",
      getGapClasses(gap, gapX, gapY),
      getResponsiveGapClasses({
        smGap,
        smGapX,
        smGapY,
        mdGap,
        mdGapX,
        mdGapY,
        lgGap,
        lgGapX,
        lgGapY,
        xlGap,
        xlGapX,
        xlGapY,
        xxlGap,
        xxlGapX,
        xxlGapY,
      }),
      getResponsiveInsetClasses(props),
      getResponsiveDimensionClasses(props),
      getResponsiveDisplayClasses(props),
      getResponsiveOverflowClasses(props),
      getResponsiveAlignmentClasses(props, props),
      getResponsiveGridTemplateClasses(props),
      getResponsiveTextSizeClasses(props),
      getResponsiveTextAlignClasses(props),
      getResponsiveMarginClasses(props),
      getLayoutExtendedClasses(props),
      getLayoutStyleClasses({
        padding,
        paddingX,
        paddingY,
        paddingTop,
        paddingBottom,
        paddingLeft,
        paddingRight,
        surface,
        radius,
        border,
        maxWidth,
        marginTop,
        marginBottom,
        marginLeft,
        marginRight,
        centered,
        textAlign,
        textSize,
        textWeight,
        foreground,
        textLeading,
        textTracking,
        textFamily,
        textTransform,
        fullWidth,
        minWidth,
        minHeight,
        width,
        height,
        maxHeight,
        overflow,
        overflowX,
        overflowY,
        position,
        background,
        hoverBackground,
        borderColor,
        borderSide,
        borderStyle,
        shadow,
        backdropBlur,
        zIndex,
        inset,
        top,
        right,
        bottom,
        left,
        cursor,
        transition,
        scrollbar,
        group,
        grow,
        noShrink,
      }),
      align && layoutAlignClasses[align],
      justify && layoutJustifyClasses[justify],
      className,
    ),
  });
}

export function Grid({
  asChild = false,
  gap,
  gapX,
  gapY,
  smGap,
  smGapX,
  smGapY,
  mdGap,
  mdGapX,
  mdGapY,
  lgGap,
  lgGapX,
  lgGapY,
  xlGap,
  xlGapX,
  xlGapY,
  xxlGap,
  xxlGapX,
  xxlGapY,
  align,
  justify,
  className,
  padding,
  paddingX,
  paddingY,
  paddingTop,
  paddingBottom,
  paddingLeft,
  paddingRight,
  surface,
  radius,
  border,
  maxWidth,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  centered,
  textAlign,
  textSize,
  textWeight,
  foreground,
  textLeading,
  textTracking,
  textFamily,
  textTransform,
  fullWidth,
  minWidth,
  minHeight,
  width,
  height,
  maxHeight,
  overflow,
  overflowX,
  overflowY,
  position,
  background,
  hoverBackground,
  borderColor,
  borderSide,
  borderStyle,
  shadow,
  backdropBlur,
  zIndex,
  inset,
  top,
  right,
  bottom,
  left,
  cursor,
  transition,
  scrollbar,
  group,
  grow,
  noShrink,
  columns,
  smColumns,
  mdColumns,
  lgColumns,
  xlColumns,
  xxlColumns,
  ...props
}: LayoutProps & {
  asChild?: boolean;
  columns?: GridColumns;
  smColumns?: GridColumns;
  mdColumns?: GridColumns;
  lgColumns?: GridColumns;
  xlColumns?: GridColumns;
  xxlColumns?: GridColumns;
}) {
  const domProps = omitResponsiveLayoutProps(props);
  return createElement(asChild ? Slot.Root : "div", {
    ...domProps,
    className: cn(
      "grid",
      getGapClasses(gap, gapX, gapY),
      getResponsiveGapClasses({
        smGap,
        smGapX,
        smGapY,
        mdGap,
        mdGapX,
        mdGapY,
        lgGap,
        lgGapX,
        lgGapY,
        xlGap,
        xlGapX,
        xlGapY,
        xxlGap,
        xxlGapX,
        xxlGapY,
      }),
      getResponsiveInsetClasses(props),
      getResponsiveDimensionClasses(props),
      getResponsiveDisplayClasses(props),
      getResponsiveOverflowClasses(props),
      getResponsiveAlignmentClasses(props, props),
      getResponsiveGridTemplateClasses(props),
      getResponsiveTextSizeClasses(props),
      getResponsiveTextAlignClasses(props),
      getResponsiveMarginClasses(props),
      getLayoutExtendedClasses(props),
      getLayoutStyleClasses({
        padding,
        paddingX,
        paddingY,
        paddingTop,
        paddingBottom,
        paddingLeft,
        paddingRight,
        surface,
        radius,
        border,
        maxWidth,
        marginTop,
        marginBottom,
        marginLeft,
        marginRight,
        centered,
        textAlign,
        textSize,
        textWeight,
        foreground,
        textLeading,
        textTracking,
        textFamily,
        textTransform,
        fullWidth,
        minWidth,
        minHeight,
        width,
        height,
        maxHeight,
        overflow,
        overflowX,
        overflowY,
        position,
        background,
        hoverBackground,
        borderColor,
        borderSide,
        borderStyle,
        shadow,
        backdropBlur,
        zIndex,
        inset,
        top,
        right,
        bottom,
        left,
        cursor,
        transition,
        scrollbar,
        group,
        grow,
        noShrink,
      }),
      align && layoutAlignClasses[align],
      justify && layoutJustifyClasses[justify],
      columns && gridColumnClasses[columns],
      smColumns && responsiveGridColumnClasses.sm[smColumns],
      mdColumns && responsiveGridColumnClasses.md[mdColumns],
      lgColumns && responsiveGridColumnClasses.lg[lgColumns],
      xlColumns && responsiveGridColumnClasses.xl[xlColumns],
      xxlColumns && responsiveGridColumnClasses["2xl"][xxlColumns],
      className,
    ),
  });
}
