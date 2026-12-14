import type { ReactNode } from "react";

export default function DashboardCard({ children }: { children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-2xl border border-bpim-border bg-bpim-surface p-4">
      {children}
    </div>
  );
}
