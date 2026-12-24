import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_THEME } from "@/constants/theme/roles";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import UserCardFrame, {
  UserCardFrameSkeleton,
} from "@/components/ui/complex/user/user-card-frame/user-card-frame";

const meta = {
  title: "User/UserCardFrame",
  component: UserCardFrame,
  args: {
    onClick: () => {},
    stripeColor: "#3b82f6",
    children: (
      <div className="flex w-full justify-between text-xs">
        <span className="font-bold">player</span>
        <span className="font-mono">42.10</span>
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UserCardFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** ロールごとの枠・塗り・右下のアイコン */
export const Roles: Story = {
  render: (args) => (
    <Flex direction="col" gap={3}>
      {Object.keys(ROLE_THEME).map((role) => (
        <UserCardFrame key={role} {...args} role={role}>
          <Text textStyle="bodyStrong">{role}</Text>
        </UserCardFrame>
      ))}
    </Flex>
  ),
};
/** 読み込み中 */
export const Loading: Story = {
  render: () => (
    <UserCardFrameSkeleton>
      <Skeleton shape="circle" className="h-10 w-10" />
      <Skeleton className="h-10 flex-1" />
    </UserCardFrameSkeleton>
  ),
};
