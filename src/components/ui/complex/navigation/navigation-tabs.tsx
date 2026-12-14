"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AppTabsGroup, appTabsListVariants, appTabsTriggerVariants } from "@/components/ui/complex/tabs";
import type { AppTabsVisual } from "@/types/ui/tabs";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

export type NavigationVisual = AppTabsVisual;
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
        <ul className={cn(appTabsListVariants({ visual }), "flex gap-1")}>
          {props.items.map((item) => (
            <li key={item.href} className="min-w-0 flex-1">
              <Link
                href={item.href}
                shallow={props.shallow}
                aria-label={item.label}
                aria-current={props.value === item.href ? "page" : undefined}
                className={cn(
                  appTabsTriggerVariants({ visual }),
                  "w-full px-2 text-bpim-text hover:bg-bpim-overlay/50 aria-[current=page]:bg-bpim-primary",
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
        <AppTabsGroup
          aria-label={label}
          visual={visual}
          iconOnly={iconOnly}
          listClassName="flex min-w-max gap-1"
          tabs={props.items}
        />
      </div>
      {props.items.map((item) => (
        <TabsContent key={item.value} value={item.value}>
          {item.panel}
        </TabsContent>
      ))}
    </Tabs>
  );
}
