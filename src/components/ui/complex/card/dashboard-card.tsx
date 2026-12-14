import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function DashboardCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("w-full min-w-0 rounded-2xl border border-bpim-border bg-bpim-surface p-4", className)}>
      {children}
    </div>
  );
}
