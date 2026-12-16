import { ReactNode } from "react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
  <Grid cols={{ base: 1, lg: 5 }} align="center" gap={{ base: 8, lg: 8 }}>
    <Flex
      direction="col"
      gap={4}
      colSpan={{ lg: 2 }}
      order={{ lg: flip ? "last" : undefined }}
    >
      <Text textStyle="bodyStrong" tone="primary">
        {tag}
      </Text>
      <Text as="h3" textStyle="display" tone="default">
        {title}
      </Text>
      <Flex textStyle="lead" prose tone="muted" direction="col" gap={2}>
        {children}
      </Flex>
    </Flex>
    <Box colSpan={{ lg: 3 }} order={{ lg: flip ? "first" : undefined }}>
      {visual}
    </Box>
  </Grid>
);
