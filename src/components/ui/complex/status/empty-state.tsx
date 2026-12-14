import { useId } from "react";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
        <Inline gap="lg" wrap align="stretch" justify="center" fullWidth>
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
                  <Icon aria-hidden className="size-5 text-bpim-primary" />
                )}
                <Text
                  id={labelId}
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
                width={action.caption || Icon ? "46" : undefined}
                height="auto"
                minHeight="8"
                maxWidth="full"
                direction="column"
                gap="md"
                whitespace="normal"
                textAlign="center"
                justify={action.caption || Icon ? "start" : undefined}
                borderColor={action.caption || Icon ? "default" : undefined}
                background={action.caption || Icon ? "raised-soft" : undefined}
                paddingX={action.caption || Icon ? "sm" : "lg"}
                paddingY={action.caption || Icon ? "xl" : "sm"}
                hoverBackground={action.caption || Icon ? "raised" : undefined}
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
                width={action.caption || Icon ? "46" : undefined}
                height="auto"
                minHeight="8"
                maxWidth="full"
                direction="column"
                gap="md"
                whitespace="normal"
                textAlign="center"
                justify={action.caption || Icon ? "start" : undefined}
                borderColor={action.caption || Icon ? "default" : undefined}
                background={action.caption || Icon ? "raised-soft" : undefined}
                paddingX={action.caption || Icon ? "sm" : "lg"}
                paddingY={action.caption || Icon ? "xl" : "sm"}
                hoverBackground={action.caption || Icon ? "raised" : undefined}
                onClick={action.onClick}
                {...accessibleName}
              >
                {content}
              </Button>
            );
          })}
        </Inline>
      )}
    </Stack>
  );
}
