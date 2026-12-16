import type { ComponentPropsWithRef, ElementType } from "react";
import Box, {
  type BoxProps,
  type OwnProps,
} from "@/components/ui/complex/layout/box/box";

export type GridProps<T extends ElementType = "div"> = Omit<
  OwnProps<T>,
  "display"
> &
  Omit<ComponentPropsWithRef<T>, keyof OwnProps<T>> & {
    /** inline-grid にする */
    inline?: boolean;
  };

/** display: grid の Box。等分の列は cols（cols={2} → grid-cols-2）、列ごとの幅は template */
export default function Grid<T extends ElementType = "div">({
  inline,
  ...props
}: GridProps<T>) {
  return (
    <Box
      display={inline ? "inline-grid" : "grid"}
      {...(props as BoxProps<T>)}
    />
  );
}
