import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Mail } from "lucide-react";
import Flex from "@/components/ui/complex/layout/box/flex";
import ProviderButton from "@/components/ui/complex/user/provider-button/provider-button";

const meta = {
  title: "User/ProviderButton",
  component: ProviderButton,
  args: { icon: <Mail />, label: "メールアドレスでログイン" },
} satisfies Meta<typeof ProviderButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Brands: Story = {
  render: (args) => (
    <Flex direction="col" gap={3} maxW="sm">
      <ProviderButton
        {...args}
        brand="google"
        size="lg"
        layout="row"
        label="Google でログイン"
      />
      <ProviderButton {...args} brand="line" label="LINE" />
      <ProviderButton {...args} />
      <ProviderButton {...args} layout="row" />
    </Flex>
  ),
};
