import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Disclosure, DISCLOSURE_VARIANTS } from "./disclosure";
import { CodeBlock } from "@/components/ui/complex/typography/code-block";
import { Stack } from "@/components/ui/complex/layout/layout";

const meta = {
  title: "Complex/dialog/Disclosure",
  component: Disclosure,
  argTypes: {
    variant: { control: "select", options: Object.keys(DISCLOSURE_VARIANTS) },
  },
} satisfies Meta<typeof Disclosure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variants = {
  args: { title: "詳細" },
  render: () => (
    <Stack gap="xl">
      <Disclosure title="診断情報" variant="diagnostic">
        <CodeBlock variant="error">Request failed: 500</CodeBlock>
      </Disclosure>
      <Disclosure title="ログを表示" variant="surface">
        <CodeBlock variant="feedback">ログの内容</CodeBlock>
      </Disclosure>
    </Stack>
  ),
} satisfies Story;
