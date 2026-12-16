"use client";

import * as React from "react";
import { Separator as SeparatorPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

// page はページの大きな区切り（gap-8 の縦並びの中で、前後をさらに空ける）
const SPACING = { none: "", page: "my-12" } as const;

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  spacing = "none",
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root> & {
  spacing?: keyof typeof SPACING;
}) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        SPACING[spacing],
        className,
      )}
      {...props}
    />
  );
}

export { Separator };
