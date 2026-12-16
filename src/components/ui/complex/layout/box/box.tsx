import {
  Children,
  cloneElement,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ElementType,
  type ReactElement,
  type ReactNode,
} from "react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";
import {
  resolveStyleProps,
  type StyleProps,
} from "@/components/ui/complex/layout/box/classes";
import {
  resolveTypography,
  type TypographyProps,
} from "@/components/ui/complex/layout/box/typography";
import {
  resolvePad,
  type PadProps,
} from "@/components/ui/complex/layout/box/pad";
import {
  resolveRule,
  type RuleProps,
} from "@/components/ui/complex/layout/box/rule";
import {
  resolveTemplate,
  type TemplateProps,
} from "@/components/ui/complex/layout/box/template";

export type OwnProps<T extends ElementType> = StyleProps &
  TypographyProps &
  PadProps &
  RuleProps &
  TemplateProps & {
    /** 描く要素（"section"・"button" や lucide のアイコン等）。既定は div */
    as?: T;
    /** 子の要素 1 つにクラスを渡す（Button・Link 等、props 名がぶつかる部品に使う） */
    asChild?: boolean;
    className?: string;
    style?: CSSProperties;
  };

export type BoxProps<T extends ElementType = "div"> = OwnProps<T> &
  Omit<ComponentPropsWithRef<T>, keyof OwnProps<T>>;

/**
 * 見た目を props で書く土台。props 名は CSS の性質、値は Tailwind の値そのまま（p={4} → p-4）。
 * 画面幅ごとは p={{ base: 2, md: 4 }}、状態ごとは _hover={{ bg: "bpim-overlay" }}。値はリテラルで書く（pnpm gen-box-safelist が拾う）
 */
export default function Box<T extends ElementType = "div">({
  as,
  asChild,
  className,
  ...props
}: BoxProps<T>) {
  const tpl = resolveTemplate(props as TemplateProps);
  const typo = resolveTypography(tpl.rest as TypographyProps);
  const pad = resolvePad(typo.rest as PadProps);
  const rule = resolveRule(pad.rest as RuleProps);
  const styled = resolveStyleProps(rule.rest as Record<string, unknown>);
  const resolved = {
    className: [
      tpl.className,
      typo.className,
      pad.className,
      rule.className,
      styled.className,
    ]
      .filter(Boolean)
      .join(" "),
    rest: styled.rest,
  };
  if (asChild) {
    // 子の className とも cn で合わせ、ぶつかるクラスは子の側を残す（Slot の連結では残らない）
    const { children, ...rest } = resolved.rest as { children?: ReactNode };
    const child = Children.only(children) as ReactElement<{
      className?: string;
    }>;
    const merged = cn(resolved.className, className, child.props.className);
    return (
      <Slot.Root {...rest}>
        {cloneElement(child, { className: merged || undefined })}
      </Slot.Root>
    );
  }
  const Comp: ElementType = as ?? "div";
  const merged = className
    ? cn(resolved.className, className)
    : resolved.className;
  return <Comp {...resolved.rest} className={merged || undefined} />;
}
