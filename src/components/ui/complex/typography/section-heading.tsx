import type { ReactNode } from "react";
import Text from "./text";

export type SectionHeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
export type SectionHeadingVariant = "default" | "eyebrow";

export interface SectionHeadingProps {
  as?: SectionHeadingLevel;
  variant?: SectionHeadingVariant;
  className?: string;
  children: ReactNode;
}

/** 見出しの意味レベルは呼び出し元で選び、共通の見た目を適用する */
export default function SectionHeading({
  as: Heading = "h3",
  variant = "default",
  className,
  children,
}: SectionHeadingProps) {
  return (
    <Text
      as={Heading}
      variant={variant === "default" ? "strong" : "section-eyebrow"}
      className={className}
    >
      {children}
    </Text>
  );
}
