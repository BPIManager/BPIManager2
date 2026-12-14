import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { Stack } from "@/components/ui/complex/layout/layout";

interface NavigationItem {
  label: string;
  href: string;
  icon?: LucideIcon;
}

export interface AppNavigationProps {
  label: string;
  currentHref: string;
  groups: readonly {
    label: string;
    items: readonly NavigationItem[];
    defaultOpen?: boolean;
  }[];
}

export default function AppNavigation({
  label,
  currentHref,
  groups,
}: AppNavigationProps) {
  return (
    <nav aria-label={label} className="flex flex-col gap-3">
      {groups.map((group) => (
        <Collapsible
          key={group.label}
          defaultOpen={group.defaultOpen ?? true}
          className="flex flex-col gap-1"
        >
          <CollapsibleTrigger
            type="button"
            className="group flex min-h-7 w-full items-center gap-2 rounded-lg px-3 py-1 text-left text-xs font-bold text-bpim-muted hover:bg-bpim-overlay/50 hover:text-bpim-text focus-visible:outline-2 focus-visible:outline-bpim-primary"
          >
            <ChevronRight
              aria-hidden
              className="size-4 shrink-0 group-data-[state=open]:rotate-90"
            />
            {group.label}
          </CollapsibleTrigger>
          <CollapsibleContent asChild>
            <Stack asChild gap="micro">
              <ul>
                {group.items.map(({ label: itemLabel, href, icon: Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={href === currentHref ? "page" : undefined}
                      className={cn(
                        "flex min-h-7 items-center gap-2 rounded-lg px-3 py-1 pl-7 text-xs text-bpim-text focus-visible:outline-2 focus-visible:outline-bpim-primary",
                        href === currentHref
                          ? "bg-bpim-overlay font-bold"
                          : "hover:bg-bpim-overlay/50",
                      )}
                    >
                      {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
                      {itemLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </Stack>
          </CollapsibleContent>
        </Collapsible>
      ))}
    </nav>
  );
}
