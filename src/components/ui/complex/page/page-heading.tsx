import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export interface PageHeadingProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: { label: string; href: string };
  rightElement?: ReactNode;
}

export default function PageHeading({
  title,
  description,
  icon: Icon,
  action,
  rightElement,
}: PageHeadingProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-bpim-border px-4 py-4 md:px-8">
      <Stack gap="md" minWidth="0">
        <Inline asChild align="center" gap="md">
          <Text variant="inherit" as="h1" size="xl" weight="bold" color="text">
            {Icon && (
              <Icon aria-hidden className="size-5 shrink-0 text-bpim-primary" />
            )}
            {title}
          </Text>
        </Inline>
        {description && (
          <Text as="p" variant="supporting">
            {description}
          </Text>
        )}
      </Stack>
      {action && (
        <Button asChild variant="outline">
          <Link href={action.href}>{action.label}</Link>
        </Button>
      )}
      {rightElement}
    </header>
  );
}
