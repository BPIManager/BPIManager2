import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CODE_BLOCK_VARIANTS, CodeBlock } from "./code-block";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "./text";

const meta = {
  title: "Complex/typography/CodeBlock",
  component: CodeBlock,
  argTypes: {
    variant: { control: "select", options: Object.keys(CODE_BLOCK_VARIANTS) },
  },
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: {
    variant: "formula",
    children: "BPI(s) = sign(s - k) × 100 × score-rate",
  },
} satisfies Story;

export const Variants = {
  render: () => (
    <Stack gap="xl">
      {Object.keys(CODE_BLOCK_VARIANTS).map((variant) => (
        <Stack key={variant} gap="xs">
          <Text variant="supporting">{variant}</Text>
          <CodeBlock variant={variant as keyof typeof CODE_BLOCK_VARIANTS}>
            {
              {
                feedback: "ログのプレビュー",
                error: "Error details",
                fetchError: "Fetch error",
                formula: "BPI(s) = f(score)",
                muted: "API response",
              }[variant as keyof typeof CODE_BLOCK_VARIANTS]
            }
          </CodeBlock>
        </Stack>
      ))}
    </Stack>
  ),
} satisfies Story;
