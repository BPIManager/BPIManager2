import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CopyField from "@/components/ui/complex/form/copy-field/copy-field";

const meta = {
  title: "Form/CopyField",
  component: CopyField,
  args: { value: "https://bpim.example/mcp", onCopy: () => {} },
} satisfies Meta<typeof CopyField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithAction: Story = {
  args: { value: "sk_live_xxxxxxxxxxxx", action: "再発行", onAction: () => {} },
};
export const Empty: Story = {
  args: {
    value: "",
    placeholder: "未発行",
    onCopy: undefined,
    action: "発行",
    onAction: () => {},
  },
};
