import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Download, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import SettingRow, {
  SettingGroup,
} from "@/components/ui/complex/form/setting-row/setting-row";

const meta = {
  title: "Form/SettingRow",
  component: SettingRow,
  args: {
    title: "ダッシュボードのレイアウト",
    description: "ダッシュボードに表示するカードと並び順を変更します。",
    icon: LayoutDashboard,
  },
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="max-w-3xl">
      <SettingGroup title="表示" note="設定はこの端末のみに保存されます">
        <SettingRow {...args}>
          <Button variant="outline" size="sm">
            <LayoutDashboard className="h-4 w-4" />
            編集する
          </Button>
        </SettingRow>
      </SettingGroup>
    </div>
  ),
} satisfies Meta<typeof SettingRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithoutDescription: Story = {
  args: { title: "データの書き出し", description: undefined, icon: Download },
};
export const Danger: Story = {
  args: { title: "アカウントの削除", icon: Download, danger: true },
};
