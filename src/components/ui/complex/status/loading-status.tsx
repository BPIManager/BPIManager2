import { LoaderCircle } from "lucide-react";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

export default function LoadingStatus({ label }: { label: string }) {
  return (
    <Inline
      asChild
      align="center"
      justify="center"
      gap="md"
      paddingX="xl"
      paddingY="3xl"
    >
      <Text role="status" as="p" variant="muted">
        <LoaderCircle
          aria-hidden
          className="size-5 text-bpim-primary motion-safe:animate-spin"
        />
        {label}
      </Text>
    </Inline>
  );
}
