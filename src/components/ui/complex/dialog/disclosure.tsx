import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

export const DISCLOSURE_VARIANTS = {
  surface: {
    container: "rounded-lg bg-bpim-surface-2 px-3 py-2 text-xs",
    summary: "disclosure-summary",
  },
  diagnostic: {
    container: "w-full max-w-sm text-left text-xs text-bpim-muted",
    summary: "disclosure-summary-focus",
  },
} as const;

export type DisclosureVariant = keyof typeof DISCLOSURE_VARIANTS;

type DisclosureProps = Omit<ComponentProps<"details">, "children"> & {
  title: ReactNode;
  variant?: DisclosureVariant;
  children?: ReactNode;
};

export function Disclosure({
  title,
  variant = "surface",
  className,
  children,
  ...props
}: DisclosureProps) {
  const styles = DISCLOSURE_VARIANTS[variant];
  return (
    <details
      data-slot="disclosure"
      className={cn(styles.container, className)}
      {...props}
    >
      <Text as="summary" variant={styles.summary}>
        {title}
      </Text>
      {children}
    </details>
  );
}
