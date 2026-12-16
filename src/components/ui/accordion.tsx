import * as React from "react";
import { Accordion as AccordionPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";

function Accordion({
  className,
  framed = false,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root> & {
  /** 角丸の枠で囲んだ一覧として置く。見出し・中身は padded と組み合わせる */
  framed?: boolean;
}) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn(
        "flex w-full flex-col",
        framed && "overflow-hidden rounded-xl border border-bpim-border",
        className,
      )}
      {...props}
    />
  );
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("not-last:border-b border-bpim-border", className)}
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  padded = false,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger> & {
  /** 枠の内側に置く行の見出し（左右に余白、触れたら塗る） */
  padded?: boolean;
}) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-start justify-between rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:after:border-ring disabled:pointer-events-none disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground",
          padded &&
            "items-center gap-3 rounded-none px-4 py-3 text-sm font-bold text-bpim-text transition-colors hover:bg-bpim-overlay/60 hover:no-underline",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden"
        />
        <ChevronUpIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className,
  children,
  plain = false,
  padded = false,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content> & {
  /** 中のリンク・段落に文章用の下線と余白を付けない（部品を並べるとき） */
  plain?: boolean;
  /** padded の見出しに揃えて左右と下に余白を取る */
  padded?: boolean;
}) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden text-sm data-open:animate-accordion-down data-closed:animate-accordion-up"
      {...props}
    >
      <div
        className={cn(
          padded ? "px-4 pt-1 pb-4" : "pt-0 pb-2.5",
          !plain &&
            "[&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
