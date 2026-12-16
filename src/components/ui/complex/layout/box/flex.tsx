import type { ComponentPropsWithRef, ElementType } from "react";
import Box, {
  type BoxProps,
  type OwnProps,
} from "@/components/ui/complex/layout/box/box";

export type FlexProps<T extends ElementType = "div"> = Omit<
  OwnProps<T>,
  "display"
> &
  Omit<ComponentPropsWithRef<T>, keyof OwnProps<T>> & {
    /** inline-flex にする */
    inline?: boolean;
  };

/** display: flex の Box。並べる向きは direction（既定は row、Tailwind と同じ） */
export default function Flex<T extends ElementType = "div">({
  inline,
  ...props
}: FlexProps<T>) {
  return (
    <Box
      display={inline ? "inline-flex" : "flex"}
      {...(props as BoxProps<T>)}
    />
  );
}
