import type { LucideIcon } from "lucide-react";
import NavigationTabs, { type NavigationVisual } from "./navigation-tabs";

export interface LinkTabsProps {
  label: string;
  currentHref: string;
  items: readonly { label: string; href: string; icon?: LucideIcon }[];
  visual?: NavigationVisual;
  iconOnly?: boolean;
  shallow?: boolean;
}

export default function LinkTabs({ currentHref, ...props }: LinkTabsProps) {
  return <NavigationTabs mode="link" value={currentHref} {...props} />;
}
