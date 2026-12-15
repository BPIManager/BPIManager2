import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CopyField from "./copy-field";

const meta = {
  title: "Complex/form/CopyField",
  component: CopyField,
} satisfies Meta<typeof CopyField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Invitation = {
  args: {
    label: "招待リンク",
    value: "https://example.com/invite/preview",
    copy: { label: "コピー", onClick: () => {} },
  },
} satisfies Story;
