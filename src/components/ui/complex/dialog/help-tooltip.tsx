import { CircleHelp, X } from "lucide-react";
import { Popover } from "radix-ui";
import type { ReactNode } from "react";

interface HelpTopic {
  title: string;
  description?: string;
  points?: readonly string[];
}

export interface HelpTooltipProps {
  label: string;
  closeLabel: string;
  content?: string | readonly HelpTopic[];
  children?: ReactNode;
  align?: "left" | "right";
}

export default function HelpTooltip({ label, closeLabel, content, children, align = "left" }: HelpTooltipProps) {
  return (
    <Popover.Root>
      <Popover.Trigger
        type="button"
        aria-label={label}
        className="inline-flex shrink-0 items-center rounded-sm text-bpim-muted hover:text-bpim-primary focus-visible:outline-2 focus-visible:outline-bpim-primary data-open:text-bpim-primary"
      >
        <CircleHelp aria-hidden className="size-3.5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align={align === "right" ? "end" : "start"}
          alignOffset={-8}
          sideOffset={8}
          collisionPadding={16}
          className="relative z-1010 w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-bpim-border bg-bpim-surface text-xs leading-relaxed text-bpim-text"
          aria-label={label}
        >
          <div className="flex max-h-[min(70vh,var(--radix-popover-content-available-height))] flex-col gap-3 overflow-y-auto p-4 pe-9">
            {children ?? (typeof content === "string" ? <p>{content}</p> : content?.map(({ title, description, points }) => (
              <section key={title} className="flex flex-col gap-1">
                <h3 className="font-bold">{title}</h3>
                {description && <p>{description}</p>}
                {!!points?.length && (
                  <ul className="flex list-disc flex-col gap-1 ps-4">
                    {points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                )}
              </section>
            )))}
          </div>
          <Popover.Close
            type="button"
            aria-label={closeLabel}
            className="absolute end-2 top-2 rounded-sm p-1 text-bpim-muted hover:text-bpim-text focus-visible:outline-2 focus-visible:outline-bpim-primary"
          >
            <X aria-hidden className="size-4" />
          </Popover.Close>
          <Popover.Arrow className="size-2.5 -translate-y-1/2 rotate-45 border-b border-r border-bpim-border bg-bpim-surface fill-transparent" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
