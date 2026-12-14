import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Grid } from "@/components/ui/complex/layout/layout";

export { MockBpiHistoryChart } from "./mocks/MockBpiHistoryChart";
export { MockCurrentBpiCard } from "./mocks/MockCurrentBpiCard";
export { MockRadarChart } from "./mocks/MockRadarChart";
export { MockBpmBars } from "./mocks/MockBpmBars";
export { MockBpiDistribution } from "./mocks/MockBpiDistribution";
export { MockActivityCalendar } from "./mocks/MockActivityCalendar";
export { MockRivalBars } from "./mocks/MockRivalBars";
export { MockArenaAverage } from "./mocks/MockArenaAverage";
export { MockAaaTable } from "./mocks/MockAaaTable";

export const ShowcaseSection = ({
  tag,
  title,
  children,
  visual,
  flip = false,
}: {
  tag: string;
  title: string;
  children: ReactNode;
  visual: ReactNode;
  flip?: boolean;
}) => (
  <Grid gap="4xl" align="center" columns={1} lgColumns={5} lgGap="7xl">
    <div
      className={cn(
        "flex flex-col gap-4 lg:col-span-2",
        flip && "lg:order-last",
      )}
    >
      <Text
        as="span"
        variant="inherit"
        size="xs"
        weight="bold"
        transform="uppercase"
        tracking="display"
        color="primary"
      >
        {tag}
      </Text>
      <Text
        mdSize="2xl"
        variant="inherit"
        as="h3"
        size="xl"
        weight="bold"
        color="text"
        leading="snug"
      >
        {title}
      </Text>
      <Text className="space-y-2" as="div" variant="muted" leading="relaxed">
        {children}
      </Text>
    </div>
    <div className={cn("lg:col-span-3", flip && "lg:order-first")}>
      {visual}
    </div>
  </Grid>
);
