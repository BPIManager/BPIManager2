import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { CodeBlock } from "@/components/ui/complex/typography/code-block";
import { Disclosure } from "@/components/ui/complex/dialog/disclosure";

export interface ErrorStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  iconNode?: ReactNode;
  className?: string;
  code?: number;
  detail?: string;
  detailLabel?: string;
  retry?: { label: string; onClick: () => void };
  home?: { label: string; href: string };
}

export default function ErrorState({
  title,
  description,
  icon: Icon = CircleAlert,
  iconNode,
  className,
  code,
  detail,
  detailLabel,
  retry,
  home,
}: ErrorStateProps) {
  return (
    <Stack
      className={className}
      borderColor="danger-soft"
      gap="xl"
      align="center"
      radius="card"
      border="default"
      paddingX="xl"
      paddingY="4xl"
      textAlign="center"
    >
      {iconNode ?? <Icon aria-hidden className="size-8 text-bpim-danger" />}
      <Stack gap="xs" maxWidth="sm">
        <Text as="p" variant="strong">
          {title}
        </Text>
        <Text as="p" variant="supporting">
          {description}
        </Text>
        {code !== undefined && (
          <Text variant="inherit" as="code" size="xs" color="danger">
            HTTP {code}
          </Text>
        )}
      </Stack>
      {detail && (
        <Disclosure title={detailLabel ?? title} variant="diagnostic">
          <CodeBlock variant="error">{detail}</CodeBlock>
        </Disclosure>
      )}
      {(retry || home) && (
        <Inline gap="md" wrap align="stretch" justify="center">
          {retry && (
            <Button type="button" variant="outline" onClick={retry.onClick}>
              {retry.label}
            </Button>
          )}
          {home && (
            <Button asChild variant="outline">
              <Link href={home.href}>{home.label}</Link>
            </Button>
          )}
        </Inline>
      )}
    </Stack>
  );
}
