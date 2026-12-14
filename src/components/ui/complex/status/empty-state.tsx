import { useId } from "react";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import { cn } from "@/lib/utils";

type EmptyStateAction = {
  label: string;
  caption?: string;
  icon?: LucideIcon;
} & (
  | { href: string; openInNewTab?: boolean }
  | { onClick: () => void }
);

export type EmptyStateProps = {
  title: string;
  description?: string | readonly string[];
  actions?: readonly EmptyStateAction[];
} & (
  | { icon?: LucideIcon; animationSrc?: never }
  | { icon?: never; animationSrc: string }
);

const ACTION_CLASS = "h-auto min-h-8 max-w-full flex-col gap-2 whitespace-normal text-center";

export default function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  animationSrc,
  actions = [],
}: EmptyStateProps) {
  const id = useId();
  const paragraphs = typeof description === "string" ? [description] : description;

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-bpim-border px-4 py-10 text-center">
      {animationSrc ? (
        <span aria-hidden className="grid size-12 place-items-center">
          <LordiconAnimation src={animationSrc} size={48} />
        </span>
      ) : (
        <Icon aria-hidden className="size-12 text-bpim-subtle" />
      )}
      <div className="flex max-w-lg flex-col gap-2">
        <p className="text-sm font-normal text-bpim-text">{title}</p>
        {paragraphs?.map((paragraph, index) => (
          <p key={index} className="text-xs leading-relaxed text-bpim-muted">{paragraph}</p>
        ))}
      </div>
      {actions.length > 0 && (
        <div className="flex w-full flex-wrap items-stretch justify-center gap-3">
          {actions.map((action, index) => {
            const Icon = action.icon;
            const labelId = `${id}-action-${index}`;
            const captionId = action.caption ? `${labelId}-caption` : undefined;
            const accessibleName = { "aria-labelledby": labelId, "aria-describedby": captionId };
            const className = cn(
              ACTION_CLASS,
              action.caption || Icon ? "w-46 justify-start border-bpim-border bg-bpim-surface-2/40 px-1.5 py-4 hover:bg-bpim-surface-2" : "px-3 py-1.5",
            );
            const content = (
              <>
                {Icon && <Icon aria-hidden className="size-5 text-bpim-primary" />}
                <span id={labelId} className="text-sm leading-snug font-bold">{action.label}</span>
                {action.caption && (
                  <span id={captionId} className="text-xs leading-relaxed font-normal text-bpim-muted">{action.caption}</span>
                )}
              </>
            );

            return "href" in action ? (
              <Button key={action.label} asChild variant="outline" className={className}>
                <Link
                  href={action.href}
                  target={action.openInNewTab ? "_blank" : undefined}
                  rel={action.openInNewTab ? "noopener noreferrer" : undefined}
                  {...accessibleName}
                >
                  {content}
                </Link>
              </Button>
            ) : (
              <Button
                key={action.label}
                type="button"
                variant="outline"
                className={className}
                onClick={action.onClick}
                {...accessibleName}
              >
                {content}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}
