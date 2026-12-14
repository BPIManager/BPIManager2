import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import NavigationTabs, { type NavigationVisual } from "./navigation-tabs";

export interface PanelTabsProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  items: readonly { value: string; label: string; panel: ReactNode; icon?: LucideIcon }[];
  visual?: NavigationVisual;
  iconOnly?: boolean;
}

export default function PanelTabs(props: PanelTabsProps) {
  return <NavigationTabs mode="panel" {...props} />;
}
