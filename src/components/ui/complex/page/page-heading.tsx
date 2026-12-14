import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

export interface PageHeadingProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: { label: string; href: string };
  rightElement?: ReactNode;
}

export default function PageHeading({ title, description, icon: Icon, action, rightElement }: PageHeadingProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-bpim-border px-4 py-4 md:px-8">
      <div className="flex min-w-0 flex-col gap-2">
        <h1 className="flex items-center gap-2 text-xl font-bold text-bpim-text">
          {Icon && <Icon aria-hidden className="size-5 shrink-0 text-bpim-primary" />}
          {title}
        </h1>
        {description && <p className="text-xs text-bpim-muted">{description}</p>}
      </div>
      {action && (
        <Button asChild variant="outline">
          <Link href={action.href}>{action.label}</Link>
        </Button>
      )}
      {rightElement}
    </header>
  );
}
