import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Flex from "@/components/ui/complex/layout/box/flex";
import RoleBadge from "@/components/ui/complex/user/role-badge/role-badge";
import { ROLE_THEME } from "@/constants/theme/roles";

const meta = {
  title: "User/RoleBadge",
  component: RoleBadge,
  args: { role: "coffee", description: "", grantedAt: "2026-04-01" },
} satisfies Meta<typeof RoleBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

const Roles: Story["render"] = (args) => (
  <Flex wrap="wrap" align="center" gap={3}>
    {Object.keys(ROLE_THEME).map((role) => (
      <RoleBadge key={role} {...args} role={role} />
    ))}
  </Flex>
);

/** 一覧で名前の横に置く */
export const Compact: Story = { render: Roles };
/** プロフィール等、名前も出す */
export const Full: Story = { args: { variant: "full" }, render: Roles };
export const FullSmall: Story = {
  args: { variant: "full", size: "small" },
  render: Roles,
};
