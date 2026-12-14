import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import PrivateAccountBadge from "./private-account-badge";

const meta = {
  title: "Complex/value/PrivateAccountBadge",
  component: PrivateAccountBadge,
} satisfies Meta<typeof PrivateAccountBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "非公開アカウント" },
} satisfies Story;
