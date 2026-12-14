import {
  createElement,
  type ComponentPropsWithRef,
  type ElementType,
  type ReactNode,
} from "react";
import { Label as LabelPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import {
  getLayoutExtendedClasses,
  getLayoutResponsiveClasses,
  getLayoutStyleClasses,
  splitLayoutProps,
  type LayoutProps,
  type LayoutStyleProps,
} from "@/components/ui/complex/layout/layout";
import { TEXT_VARIANTS, type TextVariant } from "@/components/ui/text-variants";

export { TEXT_VARIANTS } from "@/components/ui/text-variants";
export type { TextVariant } from "@/components/ui/text-variants";

export type TextTag =
  | "div"
  | "p"
  | "span"
  | "small"
  | "strong"
  | "em"
  | "label"
  | "a"
  | "summary"
  | "code"
  | "li"
  | "dt"
  | "dd"
  | "time"
  | "blockquote"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6";

export const TEXT_SIZE_CLASSES = {
  "7px": "text-[7px]",
  "8px": "text-[8px]",
  "9px": "text-[9px]",
  "10px": "text-[10px]",
  "11px": "text-[11px]",
  "12px": "text-[12px]",
  "13px": "text-[13px]",
  xs: "text-xs",
  sm: "text-sm",
  base: "text-base",
  lg: "text-lg",
  xl: "text-xl",
  "2xl": "text-2xl",
  "3xl": "text-3xl",
  "4xl": "text-4xl",
  "5xl": "text-5xl",
  "6xl": "text-6xl",
  "7xl": "text-7xl",
  "8xl": "text-8xl",
  "9xl": "text-9xl",
} as const;

export const TEXT_WEIGHT_CLASSES = {
  thin: "font-thin",
  light: "font-light",
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
  extrabold: "font-extrabold",
  black: "font-black",
} as const;

export const TEXT_COLOR_CLASSES = {
  text: "text-bpim-text",
  muted: "text-bpim-muted",
  subtle: "text-bpim-subtle",
  primary: "text-bpim-primary",
  danger: "text-bpim-danger",
  success: "text-bpim-success",
  warning: "text-bpim-warning",
  info: "text-bpim-info",
  background: "text-bpim-bg",
  surface: "text-bpim-surface",
  border: "text-bpim-border",
  "text-muted": "text-bpim-text-muted",
  "muted-foreground": "text-muted-foreground",
  destructive: "text-destructive",
  "gray-600": "text-gray-600",
  "gray-800": "text-gray-800",
  "blue-400": "text-blue-400",
  "green-400": "text-green-400",
  "red-400": "text-red-400",
  "slate-200": "text-slate-200",
  "amber-300": "text-amber-300",
  "orange-400": "text-orange-400",
  "orange-500": "text-orange-500",
  "pink-500": "text-pink-500",
  "cyan-300": "text-cyan-300",
  "cyan-400": "text-cyan-400",
  "pink-400": "text-pink-400",
  "pink-300": "text-pink-300",
  "yellow-300": "text-yellow-300",
  "emerald-400": "text-emerald-400",
  "emerald-600": "text-emerald-600",
  "rose-400": "text-rose-400",
  "rose-600": "text-rose-600",
  "yellow-400": "text-yellow-400",
  "yellow-500": "text-yellow-500",
  "yellow-400/90": "text-yellow-400/90",
  "yellow-500/90": "text-yellow-500/90",
  "amber-400": "text-amber-400",
  "amber-500": "text-amber-500",
  "primary-soft": "text-bpim-primary/80",
  "primary-muted": "text-bpim-primary/60",
  "primary-dim": "text-bpim-primary/70",
  "muted-soft": "text-bpim-muted/60",
  "muted-dim": "text-bpim-muted/50",
  "muted-strong-dim": "text-bpim-muted/70",
  "text-soft": "text-bpim-text/70",
  "text-dim": "text-bpim-text/60",
  "text-faint": "text-bpim-text/40",
  "danger-soft": "text-bpim-danger/80",
  "muted-60": "text-bpim-muted/60",
  "muted-70": "text-bpim-muted/70",
  "muted-40": "text-bpim-muted/40",
  "muted-foreground-60": "text-muted-foreground/60",
  "primary-40": "text-bpim-primary/40",
  white: "text-white",
  black: "text-black",
} as const;

export type TextSize = keyof typeof TEXT_SIZE_CLASSES;
export type TextWeight = keyof typeof TEXT_WEIGHT_CLASSES;
export type TextColor = keyof typeof TEXT_COLOR_CLASSES;
export type TextAlign = "left" | "center" | "right" | "justify";
export type TextLeading =
  "none" | "tight" | "snug" | "normal" | "relaxed" | "loose" | "10px" | "1.2";
export type TextTracking =
  | "tighter"
  | "tight"
  | "normal"
  | "wide"
  | "wider"
  | "widest"
  | "display-tight"
  | "display"
  | "display-wide"
  | "display-widest";
export type TextFamily = "sans" | "mono";
export type TextTransform = "uppercase" | "lowercase" | "capitalize" | "normal";
export type TextDisplay = "inline" | "block" | "inline-block" | "hidden";
export type TextWrap =
  | "normal"
  | "nowrap"
  | "pre-wrap"
  | "pre-line"
  | "balance"
  | "pretty"
  | "words"
  | "anywhere"
  | "break-all";
export type TextOpacity =
  | 0
  | 5
  | 10
  | 15
  | 20
  | 25
  | 30
  | 35
  | 40
  | 45
  | 50
  | 55
  | 60
  | 65
  | 70
  | 75
  | 80
  | 85
  | 90
  | 95
  | 100;
export type TextBreakpoint = "sm" | "md" | "lg" | "xl" | "xxl";
export type TextMargin =
  | "none"
  | "micro"
  | "xs"
  | "sm"
  | "md"
  | "comfortable"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl"
  | "5xl"
  | "6xl"
  | "7xl"
  | "8xl";
export type TextInlineMargin = TextMargin | "auto";
export type TextWidth =
  | "auto"
  | "fit"
  | "full"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "11"
  | "12"
  | "13"
  | "14"
  | "15"
  | "16"
  | "18"
  | "20"
  | "22"
  | "24"
  | "28"
  | "32"
  | "40"
  | "48"
  | "56"
  | "64";
export type TextMaxWidth =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl"
  | "5xl"
  | "6xl"
  | "7xl"
  | "full"
  | "100";
export type TextCursor = "default" | "pointer" | "help" | "move" | "grab";

const textAlignClasses: Record<TextAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
  justify: "text-justify",
};
const textLeadingClasses: Record<TextLeading, string> = {
  none: "leading-none",
  tight: "leading-tight",
  snug: "leading-snug",
  normal: "leading-normal",
  relaxed: "leading-relaxed",
  loose: "leading-loose",
  "10px": "leading-[10px]",
  "1.2": "leading-[1.2]",
};
const textTrackingClasses: Record<TextTracking, string> = {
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
const textOpacityClasses: Record<TextOpacity, string> = {
  0: "opacity-0",
  5: "opacity-5",
  10: "opacity-10",
  15: "opacity-15",
  20: "opacity-20",
  25: "opacity-25",
  30: "opacity-30",
  35: "opacity-35",
  40: "opacity-40",
  45: "opacity-45",
  50: "opacity-50",
  55: "opacity-55",
  60: "opacity-60",
  65: "opacity-65",
  70: "opacity-70",
  75: "opacity-75",
  80: "opacity-80",
  85: "opacity-85",
  90: "opacity-90",
  95: "opacity-95",
  100: "opacity-100",
};
const responsiveTextSizeClasses: Record<
  TextBreakpoint,
  Partial<Record<TextSize, string>>
> = {
  sm: {
    xs: "sm:text-xs",
    sm: "sm:text-sm",
    base: "sm:text-base",
    lg: "sm:text-lg",
    xl: "sm:text-xl",
    "2xl": "sm:text-2xl",
    "3xl": "sm:text-3xl",
    "4xl": "sm:text-4xl",
    "5xl": "sm:text-5xl",
    "6xl": "sm:text-6xl",
    "7xl": "sm:text-7xl",
    "8xl": "sm:text-8xl",
    "9xl": "sm:text-9xl",
    "10px": "sm:text-[10px]",
    "11px": "sm:text-[11px]",
    "12px": "sm:text-[12px]",
  },
  md: {
    xs: "md:text-xs",
    sm: "md:text-sm",
    base: "md:text-base",
    lg: "md:text-lg",
    xl: "md:text-xl",
    "2xl": "md:text-2xl",
    "3xl": "md:text-3xl",
    "4xl": "md:text-4xl",
    "5xl": "md:text-5xl",
    "6xl": "md:text-6xl",
    "7xl": "md:text-7xl",
    "8xl": "md:text-8xl",
    "9xl": "md:text-9xl",
    "10px": "md:text-[10px]",
    "11px": "md:text-[11px]",
    "12px": "md:text-[12px]",
  },
  lg: {
    xs: "lg:text-xs",
    sm: "lg:text-sm",
    base: "lg:text-base",
    lg: "lg:text-lg",
    xl: "lg:text-xl",
    "2xl": "lg:text-2xl",
    "3xl": "lg:text-3xl",
    "4xl": "lg:text-4xl",
    "5xl": "lg:text-5xl",
    "6xl": "lg:text-6xl",
    "7xl": "lg:text-7xl",
    "8xl": "lg:text-8xl",
    "9xl": "lg:text-9xl",
    "10px": "lg:text-[10px]",
    "11px": "lg:text-[11px]",
    "12px": "lg:text-[12px]",
  },
  xl: {
    xs: "xl:text-xs",
    sm: "xl:text-sm",
    base: "xl:text-base",
    lg: "xl:text-lg",
    xl: "xl:text-xl",
    "2xl": "xl:text-2xl",
    "3xl": "xl:text-3xl",
    "4xl": "xl:text-4xl",
    "5xl": "xl:text-5xl",
    "6xl": "xl:text-6xl",
    "7xl": "xl:text-7xl",
    "8xl": "xl:text-8xl",
    "9xl": "xl:text-9xl",
    "10px": "xl:text-[10px]",
    "11px": "xl:text-[11px]",
    "12px": "xl:text-[12px]",
  },
  xxl: {
    xs: "2xl:text-xs",
    sm: "2xl:text-sm",
    base: "2xl:text-base",
    lg: "2xl:text-lg",
    xl: "2xl:text-xl",
    "2xl": "2xl:text-2xl",
    "3xl": "2xl:text-3xl",
    "4xl": "2xl:text-4xl",
    "5xl": "2xl:text-5xl",
    "6xl": "2xl:text-6xl",
    "7xl": "2xl:text-7xl",
    "8xl": "2xl:text-8xl",
    "9xl": "2xl:text-9xl",
    "10px": "2xl:text-[10px]",
    "11px": "2xl:text-[11px]",
    "12px": "2xl:text-[12px]",
  },
};
const textTransformClasses: Record<TextTransform, string> = {
  uppercase: "uppercase",
  lowercase: "lowercase",
  capitalize: "capitalize",
  normal: "normal-case",
};
const textLineClampClasses = {
  1: "line-clamp-1",
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
  5: "line-clamp-5",
  6: "line-clamp-6",
} as const;
const textDisplayClasses: Record<TextDisplay, string> = {
  inline: "inline",
  block: "block",
  "inline-block": "inline-block",
  hidden: "hidden",
};
const responsiveTextDisplayClasses: Record<
  TextBreakpoint,
  Partial<Record<TextDisplay, string>>
> = {
  sm: {
    inline: "sm:inline",
    block: "sm:block",
    "inline-block": "sm:inline-block",
    hidden: "sm:hidden",
  },
  md: {
    inline: "md:inline",
    block: "md:block",
    "inline-block": "md:inline-block",
    hidden: "md:hidden",
  },
  lg: {
    inline: "lg:inline",
    block: "lg:block",
    "inline-block": "lg:inline-block",
    hidden: "lg:hidden",
  },
  xl: {
    inline: "xl:inline",
    block: "xl:block",
    "inline-block": "xl:inline-block",
    hidden: "xl:hidden",
  },
  xxl: {
    inline: "2xl:inline",
    block: "2xl:block",
    "inline-block": "2xl:inline-block",
    hidden: "2xl:hidden",
  },
};
const textWrapClasses: Record<TextWrap, string> = {
  normal: "text-wrap",
  nowrap: "text-nowrap",
  "pre-line": "whitespace-pre-line",
  balance: "text-balance",
  pretty: "text-pretty",
  words: "wrap-break-word",
  anywhere: "wrap-anywhere",
  "break-all": "break-all",
  "pre-wrap": "whitespace-pre-wrap",
};
const textHoverColorClasses: Partial<Record<TextColor, string>> = {
  text: "hover:text-bpim-text",
  muted: "hover:text-bpim-muted",
  primary: "hover:text-bpim-primary",
  danger: "hover:text-bpim-danger",
  success: "hover:text-bpim-success",
  warning: "hover:text-bpim-warning",
  subtle: "hover:text-bpim-subtle",
  background: "hover:text-bpim-bg",
  "primary-soft": "hover:text-bpim-primary/80",
};
const textGroupHoverColorClasses: Partial<Record<TextColor, string>> = {
  text: "group-hover:text-bpim-text",
  primary: "group-hover:text-bpim-primary",
};
const textDecorationColorClasses = {
  primary: "decoration-bpim-primary",
  "primary-soft": "decoration-bpim-primary/30",
  text: "decoration-bpim-text",
  "text-soft": "decoration-bpim-text/30",
} as const;
const textHoverDecorationColorClasses = {
  primary: "hover:decoration-bpim-primary",
  "primary-soft": "hover:decoration-bpim-primary/30",
} as const;
const textTransitionClasses = {
  colors: "transition-colors",
  all: "transition-all",
} as const;
const textUnderlineOffsetClasses = {
  "2": "underline-offset-2",
  "4": "underline-offset-4",
} as const;
const textMarginClasses: Record<TextMargin, string> = {
  none: "",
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
};
const textMarginBottomClasses: Record<TextMargin, string> = {
  none: "",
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
};
const textMarginStartClasses: Record<TextInlineMargin, string> = {
  none: "ms-0",
  micro: "ms-0.5",
  xs: "ms-1",
  sm: "ms-1.5",
  md: "ms-2",
  comfortable: "ms-2.5",
  lg: "ms-3",
  xl: "ms-4",
  "2xl": "ms-5",
  "3xl": "ms-6",
  "4xl": "ms-8",
  "5xl": "ms-10",
  "6xl": "ms-12",
  "7xl": "ms-14",
  "8xl": "ms-16",
  auto: "ms-auto",
};
const textMarginEndClasses: Record<TextInlineMargin, string> = {
  none: "me-0",
  micro: "me-0.5",
  xs: "me-1",
  sm: "me-1.5",
  md: "me-2",
  comfortable: "me-2.5",
  lg: "me-3",
  xl: "me-4",
  "2xl": "me-5",
  "3xl": "me-6",
  "4xl": "me-8",
  "5xl": "me-10",
  "6xl": "me-12",
  "7xl": "me-14",
  "8xl": "me-16",
  auto: "me-auto",
};
const textPaddingClasses: Record<TextMargin, string> = {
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
};
const textPaddingXClasses: Record<TextMargin, string> = {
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
};
const textPaddingYClasses: Record<TextMargin, string> = {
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
};
const textCursorClasses: Record<TextCursor, string> = {
  default: "cursor-default",
  pointer: "cursor-pointer",
  help: "cursor-help",
  move: "cursor-move",
  grab: "cursor-grab",
};

type TextOwnProps = {
  asChild?: boolean;
  variant?: TextVariant;
  size?: TextSize;
  smSize?: TextSize;
  mdSize?: TextSize;
  lgSize?: TextSize;
  xlSize?: TextSize;
  xxlSize?: TextSize;
  weight?: TextWeight;
  color?: TextColor;
  hoverColor?: TextColor;
  groupHoverColor?: TextColor;
  align?: TextAlign;
  leading?: TextLeading;
  tracking?: TextTracking;
  family?: TextFamily;
  transform?: TextTransform;
  display?: TextDisplay;
  smDisplay?: TextDisplay;
  mdDisplay?: TextDisplay;
  lgDisplay?: TextDisplay;
  xlDisplay?: TextDisplay;
  xxlDisplay?: TextDisplay;
  wrap?: TextWrap;
  truncate?: boolean;
  tabular?: boolean;
  marginTop?: TextMargin;
  marginBottom?: TextMargin;
  marginStart?: TextInlineMargin;
  marginEnd?: TextInlineMargin;
  padding?: TextMargin;
  paddingX?: TextMargin;
  paddingY?: TextMargin;
  noShrink?: boolean;
  minWidth?: LayoutProps["minWidth"];
  width?: LayoutProps["width"];
  maxWidth?: LayoutProps["maxWidth"];
  grow?: boolean;
  cursor?: TextCursor;
  lineClamp?: keyof typeof textLineClampClasses;
  italic?: boolean;
  opacity?: TextOpacity;
  underline?: boolean;
  hoverUnderline?: boolean;
  underlineOffset?: keyof typeof textUnderlineOffsetClasses;
  decorationColor?: keyof typeof textDecorationColorClasses;
  hoverDecorationColor?: keyof typeof textHoverDecorationColorClasses;
  transition?: keyof typeof textTransitionClasses;
  selectNone?: boolean;
  className?: string;
  children?: ReactNode;
};

type TextLayoutProps = Partial<
  Omit<LayoutProps, keyof ComponentPropsWithRef<"span"> | keyof TextOwnProps>
>;

export type TextProps<T extends TextTag = "span"> = TextOwnProps &
  TextLayoutProps & { as?: T } & Omit<
    ComponentPropsWithRef<T>,
    keyof TextOwnProps | "as"
  >;

/** Shared typography component with semantic variants and tokenized style props. */
export default function Text<T extends TextTag = "span">({
  as,
  variant = "body",
  size,
  smSize,
  mdSize,
  lgSize,
  xlSize,
  xxlSize,
  weight,
  color,
  hoverColor,
  groupHoverColor,
  align,
  leading,
  tracking,
  family,
  transform,
  display,
  smDisplay,
  mdDisplay,
  lgDisplay,
  xlDisplay,
  xxlDisplay,
  wrap,
  truncate,
  tabular,
  marginTop,
  marginBottom,
  marginStart,
  marginEnd,
  padding,
  paddingX,
  paddingY,
  noShrink,
  minWidth,
  width,
  maxWidth,
  grow,
  cursor,
  lineClamp,
  italic,
  opacity,
  underline,
  hoverUnderline,
  underlineOffset,
  decorationColor,
  hoverDecorationColor,
  transition,
  selectNone,
  className,
  children,
  asChild,
  ...props
}: TextProps<T>) {
  const isLabel = as === "label";
  const Component: ElementType = isLabel ? LabelPrimitive.Root : (as ?? "span");
  const labelProps = isLabel ? { "data-slot": "label", asChild } : {};
  const { layoutProps, elementProps } = splitLayoutProps(props);
  return createElement(
    Component,
    {
      ...labelProps,
      ...elementProps,
      className: cn(
        isLabel &&
          "select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        TEXT_VARIANTS[variant],
        size && TEXT_SIZE_CLASSES[size],
        smSize && responsiveTextSizeClasses.sm[smSize],
        mdSize && responsiveTextSizeClasses.md[mdSize],
        lgSize && responsiveTextSizeClasses.lg[lgSize],
        xlSize && responsiveTextSizeClasses.xl[xlSize],
        xxlSize && responsiveTextSizeClasses.xxl[xxlSize],
        weight && TEXT_WEIGHT_CLASSES[weight],
        color && TEXT_COLOR_CLASSES[color],
        hoverColor && textHoverColorClasses[hoverColor],
        groupHoverColor && textGroupHoverColorClasses[groupHoverColor],
        align && textAlignClasses[align],
        leading && textLeadingClasses[leading],
        tracking && textTrackingClasses[tracking],
        family === "mono" && "font-mono",
        transform && textTransformClasses[transform],
        display && textDisplayClasses[display],
        smDisplay && responsiveTextDisplayClasses.sm[smDisplay],
        mdDisplay && responsiveTextDisplayClasses.md[mdDisplay],
        lgDisplay && responsiveTextDisplayClasses.lg[lgDisplay],
        xlDisplay && responsiveTextDisplayClasses.xl[xlDisplay],
        xxlDisplay && responsiveTextDisplayClasses.xxl[xxlDisplay],
        wrap && textWrapClasses[wrap],
        truncate && "truncate",
        tabular && "tabular-nums",
        marginTop && textMarginClasses[marginTop],
        marginBottom && textMarginBottomClasses[marginBottom],
        marginStart && textMarginStartClasses[marginStart],
        marginEnd && textMarginEndClasses[marginEnd],
        padding && textPaddingClasses[padding],
        paddingX && textPaddingXClasses[paddingX],
        paddingY && textPaddingYClasses[paddingY],
        noShrink && "shrink-0",
        grow && "flex-1",
        cursor && textCursorClasses[cursor],
        lineClamp && textLineClampClasses[lineClamp],
        italic === true && "italic",
        italic === false && "not-italic",
        opacity !== undefined && textOpacityClasses[opacity],
        underline && "underline",
        hoverUnderline && "hover:underline",
        underlineOffset && textUnderlineOffsetClasses[underlineOffset],
        decorationColor && textDecorationColorClasses[decorationColor],
        hoverDecorationColor &&
          textHoverDecorationColorClasses[hoverDecorationColor],
        transition && textTransitionClasses[transition],
        selectNone && "select-none",
        getLayoutStyleClasses({
          ...(layoutProps as LayoutStyleProps),
          minWidth,
          width,
          maxWidth,
        }),
        getLayoutResponsiveClasses(layoutProps),
        getLayoutExtendedClasses(layoutProps),
        className,
      ),
      ...props,
    },
    children,
  );
}
