import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LayoutGrid, ListMusic, ScrollText, UsersIcon } from "lucide-react";
import ShortcutTile, {
  ShortcutEditTile,
  ShortcutRow,
} from "@/components/ui/complex/navigation/shortcut-tile/shortcut-tile";

const meta = {
  title: "Navigation/ShortcutTile",
  component: ShortcutTile,
  args: { icon: <ListMusic aria-hidden />, label: "楽曲一覧", href: "#" },
  decorators: [
    (Story) => (
      <div className="rounded-xl bg-bpim-primary p-4 on-primary">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ShortcutTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Row: Story = {
  render: (args) => (
    <ShortcutRow aria-label="ショートカット">
      <ShortcutTile {...args} />
      <ShortcutTile
        icon={<ScrollText aria-hidden />}
        label="更新ログ"
        href="#"
      />
      <ShortcutTile
        icon={<UsersIcon aria-hidden />}
        label="ライバル"
        href="#"
      />
      <ShortcutEditTile
        icon={<LayoutGrid aria-hidden />}
        label="カスタマイズ"
      />
    </ShortcutRow>
  ),
};
