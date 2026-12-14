import { useId } from "react";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";
import { cn } from "@/lib/utils";

type EmptyStateAction = {
  label: string;
  caption?: string;
  icon?: LucideIcon;
} & ({ href: string; openInNewTab?: boolean } | { onClick: () => void });

export type EmptyStateProps = {
  title: string;
  description?: string | readonly string[];
  actions?: readonly EmptyStateAction[];
} & (
  | { icon?: LucideIcon; animationSrc?: never }
  | { icon?: never; animationSrc: string }
);

export default function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  animationSrc,
  actions = [],
}: EmptyStateProps) {
  const id = useId();
  const paragraphs =
    typeof description === "string" ? [description] : description;
  const detailedActions = actions.some((action) => action.icon || action.caption);

  return (
    <Stack
      borderStyle="dashed"
      gap="xl"
      align="center"
      radius="prominent"
      border="default"
      paddingX="xl"
      paddingY="5xl"
      textAlign="center"
    >
      {animationSrc ? (
        <Text
          variant="inherit"
          as="span"
          aria-hidden
          className="grid size-12 place-items-center"
        >
          <LordiconAnimation src={animationSrc} size={48} />
        </Text>
      ) : (
        <Icon aria-hidden className="size-12 text-bpim-subtle" />
      )}
      <Stack gap="md" maxWidth="lg">
        <Text variant="inherit" as="p" size="sm" weight="normal" color="text">
          {title}
        </Text>
        {paragraphs?.map((paragraph, index) => (
          <Text key={index} as="p" variant="supporting-relaxed">
            {paragraph}
          </Text>
        ))}
      </Stack>
      {actions.length > 0 && (
        <div
          className={cn(
            "flex w-full gap-3",
            detailedActions
              ? "max-w-lg flex-col"
              : "flex-wrap items-stretch justify-center",
          )}
        >
          {actions.map((action, index) => {
            const Icon = action.icon;
            const labelId = `${id}-action-${index}`;
            const captionId = action.caption ? `${labelId}-caption` : undefined;
            const accessibleName = {
              "aria-labelledby": labelId,
              "aria-describedby": captionId,
            };
            const content = (
              <>
                {Icon && (
                  <Icon aria-hidden className="size-4 shrink-0 text-bpim-primary" />
                )}
                <Text
                  id={labelId}
                  className={detailedActions ? "shrink-0" : undefined}
                  variant="inherit"
                  size="sm"
                  weight="bold"
                  leading="snug"
                >
                  {action.label}
                </Text>
                {action.caption && (
                  <Text
                    id={captionId}
                    className={detailedActions ? "min-w-0 text-left" : undefined}
                    variant="inherit"
                    size="xs"
                    weight="normal"
                    color="muted"
                    leading="relaxed"
                  >
                    {action.caption}
                  </Text>
                )}
              </>
            );

            return "href" in action ? (
              <Button
                key={action.label}
                asChild
                variant="outline"
                className={detailedActions ? "w-full justify-start text-left" : undefined}
                height="auto"
                minHeight="8"
                maxWidth="full"
                gap="md"
                whitespace="normal"
                borderColor={detailedActions ? "default" : undefined}
                background={detailedActions ? "raised-soft" : undefined}
                paddingX="lg"
                paddingY={detailedActions ? "md" : "sm"}
                hoverBackground={detailedActions ? "raised" : undefined}
              >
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
                className={detailedActions ? "w-full justify-start text-left" : undefined}
                height="auto"
                minHeight="8"
                maxWidth="full"
                gap="md"
                whitespace="normal"
                borderColor={detailedActions ? "default" : undefined}
                background={detailedActions ? "raised-soft" : undefined}
                paddingX="lg"
                paddingY={detailedActions ? "md" : "sm"}
                hoverBackground={detailedActions ? "raised" : undefined}
                onClick={action.onClick}
                {...accessibleName}
              >
                {content}
              </Button>
            );
          })}
        </div>
      )}
    </Stack>
  );
}
