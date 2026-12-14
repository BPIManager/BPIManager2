import type { LucideIcon } from "lucide-react";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export interface ErrorStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  code?: number;
  detail?: string;
  detailLabel?: string;
  retry?: { label: string; onClick: () => void };
  home?: { label: string; href: string };
}

export default function ErrorState({ title, description, icon: Icon = CircleAlert, code, detail, detailLabel, retry, home }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-bpim-danger/30 px-4 py-8 text-center">
      <Icon aria-hidden className="size-8 text-bpim-danger" />
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-sm font-bold text-bpim-text">{title}</p>
        <p className="text-xs text-bpim-muted">{description}</p>
        {code !== undefined && <code className="text-xs text-bpim-danger">HTTP {code}</code>}
      </div>
      {detail && (
        <details className="w-full max-w-sm text-left text-xs text-bpim-muted">
          <summary className="cursor-pointer focus-visible:outline-2 focus-visible:outline-bpim-primary">{detailLabel ?? title}</summary>
          <pre className="whitespace-pre-wrap break-all p-2">{detail}</pre>
        </details>
      )}
      {(retry || home) && (
        <div className="flex flex-wrap justify-center gap-2">
          {retry && <Button type="button" variant="outline" onClick={retry.onClick}>{retry.label}</Button>}
          {home && <Button asChild variant="outline"><Link href={home.href}>{home.label}</Link></Button>}
        </div>
      )}
    </div>
  );
}
