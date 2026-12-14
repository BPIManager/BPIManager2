import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";
import { RadioGroup, RadioGroupItem } from "./radio-group";

const meta = {
  title: "UI/RadioGroup",
  component: RadioGroup,
  argTypes: {
    layout: { control: "select", options: ["grid", "inline", "stack"] },
    gap: { control: "select", options: ["none", "xs", "sm", "md", "lg", "xl"] },
    wrap: { control: "boolean" },
    align: {
      control: "select",
      options: ["start", "center", "end", "baseline", "stretch"],
    },
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Layouts = {
  render: () => (
    <Stack gap="xl">
      <RadioGroup defaultValue="bug" aria-label="フィードバックの種類">
        {(["bug", "request", "question"] as const).map((value) => (
          <Text key={value} as="label" variant="choice-label">
            <RadioGroupItem value={value} />
            {{ bug: "不具合", request: "要望", question: "質問" }[value]}
          </Text>
        ))}
      </RadioGroup>
      <RadioGroup
        layout="inline"
        gap="xl"
        wrap
        align="stretch"
        defaultValue="bug"
        aria-label="フィードバックの種類"
      >
        {(["bug", "request", "question"] as const).map((value) => (
          <Text key={value} as="label" variant="choice-label">
            <RadioGroupItem value={value} />
            {{ bug: "不具合", request: "要望", question: "質問" }[value]}
          </Text>
        ))}
      </RadioGroup>
    </Stack>
  ),
} satisfies Story;
