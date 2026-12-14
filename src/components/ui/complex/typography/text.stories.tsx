import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "@/components/ui/input";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text, {
  TEXT_COLOR_CLASSES,
  TEXT_SIZE_CLASSES,
  TEXT_VARIANTS,
  TEXT_WEIGHT_CLASSES,
} from "./text";

const meta = {
  title: "Complex/typography/Text",
  component: Text,
  argTypes: {
    as: { control: "select", options: ["p", "span", "label", "h2", "h3"] },
    variant: { control: "select", options: Object.keys(TEXT_VARIANTS) },
    size: { control: "select", options: Object.keys(TEXT_SIZE_CLASSES) },
    smSize: {
      control: "select",
      options: [undefined, ...Object.keys(TEXT_SIZE_CLASSES)],
    },
    mdSize: {
      control: "select",
      options: [undefined, ...Object.keys(TEXT_SIZE_CLASSES)],
    },
    lgSize: {
      control: "select",
      options: [undefined, ...Object.keys(TEXT_SIZE_CLASSES)],
    },
    xlSize: {
      control: "select",
      options: [undefined, ...Object.keys(TEXT_SIZE_CLASSES)],
    },
    xxlSize: {
      control: "select",
      options: [undefined, ...Object.keys(TEXT_SIZE_CLASSES)],
    },
    weight: { control: "select", options: Object.keys(TEXT_WEIGHT_CLASSES) },
    color: { control: "select", options: Object.keys(TEXT_COLOR_CLASSES) },
    align: {
      control: "select",
      options: ["left", "center", "right", "justify"],
    },
    tracking: {
      control: "select",
      options: [
        "tighter",
        "tight",
        "normal",
        "wide",
        "wider",
        "widest",
        "display-tight",
        "display",
        "display-wide",
        "display-widest",
      ],
    },
    display: {
      control: "select",
      options: ["inline", "block", "inline-block", "hidden"],
    },
    smDisplay: {
      control: "select",
      options: [undefined, "inline", "block", "inline-block", "hidden"],
    },
    mdDisplay: {
      control: "select",
      options: [undefined, "inline", "block", "inline-block", "hidden"],
    },
    wrap: {
      control: "select",
      options: [
        "normal",
        "nowrap",
        "pre-wrap",
        "pre-line",
        "balance",
        "pretty",
        "words",
        "anywhere",
        "break-all",
      ],
    },
    hoverColor: { control: "select", options: Object.keys(TEXT_COLOR_CLASSES) },
    groupHoverColor: {
      control: "select",
      options: Object.keys(TEXT_COLOR_CLASSES),
    },
    truncate: { control: "boolean" },
    tabular: { control: "boolean" },
    marginTop: {
      control: "select",
      options: [
        "none",
        "micro",
        "xs",
        "sm",
        "md",
        "comfortable",
        "lg",
        "xl",
        "2xl",
        "3xl",
        "4xl",
        "5xl",
        "6xl",
        "7xl",
        "8xl",
      ],
    },
    marginBottom: {
      control: "select",
      options: [
        "none",
        "micro",
        "xs",
        "sm",
        "md",
        "comfortable",
        "lg",
        "xl",
        "2xl",
        "3xl",
        "4xl",
        "5xl",
        "6xl",
        "7xl",
        "8xl",
      ],
    },
    paddingX: {
      control: "select",
      options: [
        "none",
        "micro",
        "xs",
        "sm",
        "md",
        "comfortable",
        "lg",
        "xl",
        "2xl",
        "3xl",
        "4xl",
        "5xl",
        "6xl",
        "7xl",
        "8xl",
      ],
    },
    paddingY: {
      control: "select",
      options: [
        "none",
        "micro",
        "xs",
        "sm",
        "md",
        "comfortable",
        "lg",
        "xl",
        "2xl",
        "3xl",
        "4xl",
        "5xl",
        "6xl",
        "7xl",
        "8xl",
      ],
    },
    lineClamp: { control: "select", options: [undefined, 1, 2, 3, 4, 5, 6] },
    italic: { control: "boolean" },
    opacity: {
      control: "select",
      options: [undefined, 40, 50, 60, 70, 80, 90, 100],
    },
    underline: { control: "boolean" },
    hoverUnderline: { control: "boolean" },
    underlineOffset: { control: "select", options: [undefined, "2", "4"] },
    decorationColor: {
      control: "select",
      options: [undefined, "primary", "primary-soft", "text", "text-soft"],
    },
    hoverDecorationColor: {
      control: "select",
      options: [undefined, "primary", "primary-soft"],
    },
    transition: { control: "select", options: [undefined, "colors", "all"] },
    selectNone: { control: "boolean" },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { as: "p", variant: "body", children: "Standard body text" },
} satisfies Story;

export const Variants = {
  render: () => (
    <Stack gap="xl">
      {(
        Object.entries(TEXT_VARIANTS) as [keyof typeof TEXT_VARIANTS, string][]
      ).map(([variant]) => (
        <Stack key={variant} gap="xs">
          <Text as="code" variant="caption">
            {variant}
          </Text>
          <Text
            as={variant === "field-label" ? "label" : "p"}
            variant={variant}
          >
            {variant === "field-label" ? (
              <>
                Profile image <Text variant="danger-mark">*</Text>
              </>
            ) : (
              "Example of the shared text style."
            )}
          </Text>
        </Stack>
      ))}
    </Stack>
  ),
} satisfies Story;

export const FormField = {
  render: () => (
    <Stack gap="md">
      <Text as="label" htmlFor="typography-name" variant="field-label">
        Display name <Text variant="danger-mark">*</Text>
      </Text>
      <Input id="typography-name" placeholder="Player Name" />
      <Text as="p" variant="field-hint">
        This appears on your public profile.
      </Text>
    </Stack>
  ),
} satisfies Story;

export const ResponsiveSize: Story = {
  name: "Responsive size",
  render: () => (
    <Stack gap="sm">
      <Text as="h2" variant="inherit" size="2xl" xlSize="3xl" weight="black">
        Heading grows at xl
      </Text>
      <Text as="p" variant="inherit" size="xs" mdSize="sm" color="muted">
        Supporting text scales at md
      </Text>
    </Stack>
  ),
};
