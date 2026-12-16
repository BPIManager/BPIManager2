import type { ElementType } from "react";
import Box, { type BoxProps } from "@/components/ui/complex/layout/box/box";

/** 文字を書く Box。既定は span。段落は as="p"、見出しは as="h2" 等 */
export default function Text<T extends ElementType = "span">(
  props: BoxProps<T>,
) {
  return <Box as="span" {...(props as BoxProps<T>)} />;
}
