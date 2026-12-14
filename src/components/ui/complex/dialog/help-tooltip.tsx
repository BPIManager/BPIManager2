import { CircleHelp, X } from "lucide-react";
import { Popover } from "radix-ui";
import type { ReactNode } from "react";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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

export default function HelpTooltip({
  label,
  closeLabel,
  content,
  children,
  align = "left",
}: HelpTooltipProps) {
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
          <Stack
            maxHeight="popover"
            paddingEnd="9"
            gap="lg"
            scrollable
            padding="xl"
          >
            {children ??
              (typeof content === "string" ? (
                <p>{content}</p>
              ) : (
                content?.map(({ title, description, points }) => (
                  <Stack asChild gap="xs">
                    <section key={title}>
                      <Text variant="inherit" as="h3" weight="bold">
                        {title}
                      </Text>
                      {description && <p>{description}</p>}
                      {!!points?.length && (
                        <Stack asChild gap="xs">
                          <ul className="list-disc ps-4">
                            {points.map((point) => (
                              <li key={point}>{point}</li>
                            ))}
                          </ul>
                        </Stack>
                      )}
                    </section>
                  </Stack>
                ))
              ))}
          </Stack>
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
