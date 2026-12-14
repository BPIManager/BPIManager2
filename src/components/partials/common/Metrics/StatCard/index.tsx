import { cn } from "@/lib/utils";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

interface StatCardProps {
  label: string;
  value: string;
  accent?: string;
}

const StatCard = ({ label, value, accent }: StatCardProps) => (
  <Stack
    gap="xs"
    radius="card"
    border="default"
    surface="subtle"
    paddingX="2xl"
    paddingY="xl"
  >
    <Text
      variant="inherit"
      size="10px"
      weight="black"
      color="muted"
      tracking="widest"
      transform="uppercase"
    >
      {label}
    </Text>
    <Text
      variant="inherit"
      as="span"
      className={cn(
        "font-mono text-2xl font-black leading-none",
        accent ?? "text-bpim-text",
      )}
    >
      {value}
    </Text>
  </Stack>
);

export default StatCard;
