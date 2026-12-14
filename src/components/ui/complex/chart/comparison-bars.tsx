import Text from "@/components/ui/complex/typography/text";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";
export interface ComparisonBarsProps {
  title: string;
  firstLabel: string;
  secondLabel: string;
  minimum: number;
  maximum: number;
  rows: readonly { label: string; first: number; second: number }[];
}

export default function ComparisonBars({
  title,
  firstLabel,
  secondLabel,
  minimum,
  maximum,
  rows,
}: ComparisonBarsProps) {
  const range = maximum - minimum;
  const width = (value: number) =>
    range > 0
      ? Math.min(100, Math.max(0, ((value - minimum) / range) * 100))
      : 0;

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-sm font-bold text-bpim-text">
        {title}
      </figcaption>
      <Inline asChild wrap gap="lg">
        <Text as="div" variant="supporting">
          <Text
            variant="inherit"
            as="span"
            className="flex items-center gap-1.5"
          >
            <Text
              variant="inherit"
              as="span"
              aria-hidden
              className="size-2 rounded-sm bg-bpim-primary"
            />
            {firstLabel}
          </Text>
          <Text
            variant="inherit"
            as="span"
            className="flex items-center gap-1.5"
          >
            <Text
              variant="inherit"
              as="span"
              aria-hidden
              className="size-2 rounded-sm bg-bpim-muted"
            />
            {secondLabel}
          </Text>
        </Text>
      </Inline>
      <Stack asChild gap="md">
        <ul>
          {rows.map(({ label, first, second }) => (
            <Grid asChild align="center" gap="md">
              <li
                key={label}
                className="grid-cols-[minmax(4rem,auto)_1fr] text-xs text-bpim-text"
              >
                <span>{label}</span>
                <Grid
                  templateColumns="comparison-bars"
                  gapX="md"
                  gapY="xs"
                  align="center"
                >
                  <div
                    aria-hidden
                    className="h-2 rounded-sm bg-bpim-primary"
                    style={{ width: width(first) + "%" }}
                  />
                  <Text variant="inherit" align="right" family="mono" tabular>
                    <Text variant="inherit" as="span" className="sr-only">
                      {firstLabel}{" "}
                    </Text>
                    {first}
                  </Text>
                  <div
                    aria-hidden
                    className="h-2 rounded-sm bg-bpim-muted"
                    style={{ width: width(second) + "%" }}
                  />
                  <Text variant="inherit" align="right" family="mono" tabular>
                    <Text variant="inherit" as="span" className="sr-only">
                      {secondLabel}{" "}
                    </Text>
                    {second}
                  </Text>
                </Grid>
              </li>
            </Grid>
          ))}
        </ul>
      </Stack>
    </figure>
  );
}
