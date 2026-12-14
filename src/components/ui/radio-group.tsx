"use client";

import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import {
  layoutGapClasses,
  type LayoutGap,
} from "@/components/ui/complex/layout/layout";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

const radioGroupLayouts = {
  grid: "grid w-full",
  inline: "flex",
  stack: "flex flex-col",
} as const;

const radioGroupAlignments = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  baseline: "items-baseline",
  stretch: "items-stretch",
} as const;

type RadioGroupLayout = keyof typeof radioGroupLayouts;
type RadioGroupAlign = keyof typeof radioGroupAlignments;

function RadioGroup({
  layout = "grid",
  gap = "md",
  wrap = false,
  align,
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root> & {
  layout?: RadioGroupLayout;
  gap?: LayoutGap;
  wrap?: boolean;
  align?: RadioGroupAlign;
}) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn(
        radioGroupLayouts[layout],
        layoutGapClasses[gap],
        layout === "inline" && wrap && "flex-wrap",
        align && radioGroupAlignments[align],
        className,
      )}
      {...props}
    />
  );
}

function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full",
        "border border-input bg-bpim-surface-2/60 outline-none",
        "after:absolute after:-inset-x-3 after:-inset-y-2",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        "data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex size-4 items-center justify-center"
      >
        <Text
          variant="inherit"
          as="span"
          className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-foreground"
        />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
