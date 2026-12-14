import { LoaderCircle } from "lucide-react";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";
import { cn } from "@/lib/utils";

export default function LoadingStatus({ label, className, iconClassName }: { label: string; className?: string; iconClassName?: string }) {
  return (
    <Inline
      asChild
      align="center"
      justify="center"
      gap="md"
      paddingX="xl"
      paddingY="3xl"
    >
      <Text role="status" as="p" variant="muted" className={className}>
        <LoaderCircle
          aria-hidden
          className={cn("size-5 text-bpim-primary motion-safe:animate-spin", iconClassName)}
        />
        {label}
      </Text>
    </Inline>
  );
}
