import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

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

export function AppNavigationSection({ label, isOpen, onOpenChange, expanded, badge, children, defaultOpen }: {
  label: string;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  expanded: boolean;
  badge?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <Collapsible open={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange} className="w-full">
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" className={cn("group data-[state=open]:bg-transparent", !expanded && "group-hover/sidebar:flex")} fullWidth justify="start" gap="lg" paddingX="lg" foreground="muted" hoverBackground="overlay-muted" hoverForeground="text" display={!expanded ? "hidden" : undefined}>
          <ChevronRight aria-hidden className="h-5 w-5 shrink-0 group-data-[state=open]:hidden" />
          <ChevronDown aria-hidden className="hidden h-5 w-5 shrink-0 group-data-[state=open]:block" />
          <Text variant="inherit" size="xs" weight="bold" tracking="wider">{label}</Text>
          {badge}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className={cn("mt-1 flex flex-col gap-1", expanded ? "pl-6" : "group-hover/sidebar:pl-6")}>
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

export default function AppNavigation({
  label,
  currentHref,
  groups,
}: AppNavigationProps) {
  return (
    <nav aria-label={label} className="flex flex-col gap-3">
      {groups.map((group) => (
        <AppNavigationSection
          key={group.label}
          label={group.label}
          defaultOpen={group.defaultOpen ?? true}
          expanded
        >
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
        </AppNavigationSection>
      ))}
    </nav>
  );
}
