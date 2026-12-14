import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Grid,
  Inline,
  Stack,
  layoutGapClasses,
  type LayoutGap,
} from "./layout";
import Text from "@/components/ui/complex/typography/text";

const gaps = Object.keys(layoutGapClasses) as LayoutGap[];

const meta = {
  title: "Complex/layout/Layout",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const GapScale: Story = {
  name: "Gap scale",
  render: () => (
    <Stack gap="xl" maxWidth="4xl">
      {gaps.map((gap) => (
        <Grid
          key={gap}
          columns={2}
          gap="xl"
          align="center"
          border="subtle"
          paddingY="md"
        >
          <Text as="code" variant="caption">
            {gap} / {layoutGapClasses[gap]}
          </Text>
          <Inline gap={gap}>
            <Inline
              gap="none"
              surface="base"
              paddingX="md"
              paddingY="xs"
              radius="control"
            >
              <Text variant="caption">Item</Text>
            </Inline>
            <Inline
              gap="none"
              surface="raised"
              paddingX="md"
              paddingY="xs"
              radius="control"
            >
              <Text variant="caption">Item</Text>
            </Inline>
            <Inline
              gap="none"
              surface="raised"
              paddingX="md"
              paddingY="xs"
              radius="control"
            >
              <Text variant="caption">Item</Text>
            </Inline>
          </Inline>
        </Grid>
      ))}
    </Stack>
  ),
};

export const FlexAndGrid: Story = {
  name: "Flex and Grid",
  render: () => (
    <Grid maxWidth="3xl" columns={1} mdColumns={2} gap="3xl">
      <Stack
        gap="lg"
        surface="base"
        padding="xl"
        radius="card"
        border="default"
      >
        <Text variant="strong">Stack uses flex column</Text>
        <Stack gap="md">
          <Inline gap="none" surface="raised" padding="md" radius="control">
            <Text variant="caption">Gap md / 8px</Text>
          </Inline>
          <Inline gap="none" surface="raised" padding="md" radius="control">
            <Text variant="caption">Gap md / 8px</Text>
          </Inline>
          <Inline gap="none" surface="raised" padding="md" radius="control">
            <Text variant="caption">Gap md / 8px</Text>
          </Inline>
        </Stack>
      </Stack>
      <Stack
        gap="lg"
        surface="base"
        padding="xl"
        radius="card"
        border="default"
      >
        <Text variant="strong">Grid uses two columns</Text>
        <Grid gap="sm" columns={2}>
          {Array.from({ length: 4 }, (_, i) => (
            <Inline
              key={i}
              gap="none"
              surface="raised"
              padding="md"
              radius="control"
            >
              <Text variant="caption">Grid item {i + 1}</Text>
            </Inline>
          ))}
        </Grid>
      </Stack>
    </Grid>
  ),
};

export const ResponsiveLayout: Story = {
  name: "Responsive layout",
  render: () => (
    <Stack gap="xl" maxWidth="3xl">
      <Stack
        gap="md"
        mdGap="xl"
        rowAt="md"
        rowAlign="center"
        rowJustify="between"
        surface="subtle"
        padding="xl"
        radius="card"
        border="default"
      >
        <Stack gap="xs">
          <Text variant="strong">Stack switches to a row at md</Text>
          <Text variant="field-hint">The gap increases to xl at md.</Text>
        </Stack>
        <Text variant="caption">mdGap = xl</Text>
      </Stack>
      <Grid columns={1} mdColumns={2} gap="md" mdGap="xl">
        <Inline gap="none" surface="raised" padding="lg" radius="control">
          <Text variant="caption">Item</Text>
        </Inline>
        <Inline gap="none" surface="raised" padding="lg" radius="control">
          <Text variant="caption">mdGap = xl</Text>
        </Inline>
      </Grid>
    </Stack>
  ),
};

export const InheritedTextStyles: Story = {
  name: "Inherited text styles",
  render: () => (
    <Stack
      gap="md"
      maxWidth="md"
      textSize="sm"
      textWeight="medium"
      foreground="muted"
    >
      <Text variant="inherit">
        Stack sets shared text size, weight, and color for its content.
      </Text>
      <Inline gap="sm" textSize="xs" textWeight="bold" foreground="primary">
        <Text variant="inherit">Inline inherits shared styles too.</Text>
        <Text variant="inherit">No utility class is needed.</Text>
      </Inline>
    </Stack>
  ),
};
