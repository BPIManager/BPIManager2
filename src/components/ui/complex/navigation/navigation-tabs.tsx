"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

export type NavigationVisual = "pill" | "flat" | "minimal" | "card";
type Item = { label: string; icon?: LucideIcon };
type Props = {
  label: string;
  visual?: NavigationVisual;
  iconOnly?: boolean;
} & (
  | {
      mode: "link";
      value: string;
      shallow?: boolean;
      items: readonly (Item & { href: string })[];
    }
  | {
      mode: "panel";
      value: string;
      onValueChange: (value: string) => void;
      items: readonly (Item & { value: string; panel: ReactNode })[];
    }
);

const lists: Record<NavigationVisual, string> = {
  card: "h-12 rounded-xl border border-bpim-border bg-bpim-card/50 p-1",
  pill: "h-11 rounded-full border border-bpim-border bg-bpim-card/50 p-1.5",
  flat: "h-9 rounded-md border border-bpim-border bg-bpim-bg p-1",
  minimal: "h-9 rounded-md bg-bpim-surface-2/60 p-1",
};
const shapes: Record<NavigationVisual, string> = {
  card: "rounded-lg",
  pill: "rounded-full",
  flat: "rounded-sm",
  minimal: "rounded-md",
};
const itemClass =
  "flex h-full min-w-0 flex-1 items-center justify-center gap-2 px-2 text-xs font-bold text-bpim-text focus-visible:outline-2 focus-visible:outline-bpim-primary";

function Content({ item, iconOnly }: { item: Item; iconOnly?: boolean }) {
  const Icon = item.icon;
  return (
    <>
      {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
      <Text
        variant="inherit"
        as="span"
        className={cn(
          "min-w-0 truncate",
          iconOnly && Icon && "hidden sm:inline",
        )}
      >
        {item.label}
      </Text>
    </>
  );
}

export default function NavigationTabs(props: Props) {
  const { label, visual = "card", iconOnly } = props;
  if (props.mode === "link")
    return (
      <nav aria-label={label}>
        <ul className={cn("flex w-full gap-1", lists[visual])}>
          {props.items.map((item) => (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                shallow={props.shallow}
                aria-label={item.label}
                aria-current={props.value === item.href ? "page" : undefined}
                className={cn(
                  itemClass,
                  "w-full hover:bg-bpim-overlay/50 aria-[current=page]:bg-bpim-primary",
                  shapes[visual],
                )}
              >
                <Content item={item} iconOnly={iconOnly} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    );
  return (
    <Tabs
      value={props.value}
      onValueChange={props.onValueChange}
      className="flex flex-col gap-3"
    >
      <div className="overflow-x-auto">
        <TabsList
          aria-label={label}
          className={cn("flex min-w-max gap-1", lists[visual])}
        >
          {props.items.map((item) => (
            <TabsTrigger
              key={item.value}
              value={item.value}
              aria-label={item.label}
              className={cn(
                itemClass,
                "data-[state=active]:bg-bpim-primary data-[state=active]:text-bpim-text",
                shapes[visual],
              )}
            >
              <Content item={item} iconOnly={iconOnly} />
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {props.items.map((item) => (
        <TabsContent key={item.value} value={item.value}>
          {item.panel}
        </TabsContent>
      ))}
    </Tabs>
  );
}
