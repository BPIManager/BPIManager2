import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

export interface LinkRowProps {
  href: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: ReactNode;
  description?: ReactNode;
}

/** ページへ移る 1 行。LinkRowGroup の中に並べる */
export default function LinkRow({
  href,
  icon: Icon,
  title,
  description,
}: LinkRowProps) {
  return (
    <Link
      href={href}
      className="flex min-h-14 items-center gap-3 px-4 py-2 transition-colors outline-none hover:bg-bpim-surface-2 focus-visible:ring-2 focus-visible:ring-bpim-primary/50 focus-visible:ring-inset"
    >
      <Icon className="h-4 w-4 shrink-0 text-bpim-primary" aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-bold">{title}</span>
        {description && (
          <span className="text-xs text-bpim-muted">{description}</span>
        )}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-bpim-muted" aria-hidden />
    </Link>
  );
}

/** 行き先のまとまり。1 枚のカードに区切り線で並べる */
export function LinkRowGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xs font-bold text-bpim-muted">{title}</h2>
      <DashCard
        padding="none"
        className="flex flex-col divide-y divide-bpim-border overflow-hidden"
      >
        {children}
      </DashCard>
    </section>
  );
}
