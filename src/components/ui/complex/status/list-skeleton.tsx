import { Skeleton } from "@/components/ui/skeleton";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export default function ListSkeleton({
  label,
  rows,
}: {
  label: string;
  rows: number;
}) {
  return (
    <div role="status">
      <Text variant="inherit" as="span" className="sr-only">
        {label}
      </Text>
      <Stack aria-hidden gap="md">
        {Array.from({ length: rows }, (_, index) => (
          <Inline
            key={index}
            gap="lg"
            align="center"
            justify="between"
            radius="lg"
            border="default"
            padding="lg"
          >
            <Stack grow gap="md">
              <Skeleton className="h-3 w-2/3 motion-reduce:animate-none" />
              <Skeleton className="h-2 w-1/3 motion-reduce:animate-none" />
            </Stack>
            <Skeleton className="h-4 w-12 motion-reduce:animate-none" />
          </Inline>
        ))}
      </Stack>
    </div>
  );
}
