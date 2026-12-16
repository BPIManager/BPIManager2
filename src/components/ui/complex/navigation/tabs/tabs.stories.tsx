import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChartLine, ListOrdered, Users } from "lucide-react";
import {
  AppTabsGroup,
  Tabs,
  TabsContent,
} from "@/components/ui/complex/navigation/tabs/tabs";

const TABS = [
  { value: "list", label: "一覧", icon: ListOrdered },
  { value: "chart", label: "グラフ", icon: ChartLine },
  { value: "rivals", label: "ライバル", icon: Users },
];

const meta = {
  title: "Navigation/AppTabs",
  component: AppTabsGroup,
  args: { tabs: TABS, visual: "card" },
  parameters: { layout: "padded" },
  render: (args) => (
    <Tabs defaultValue="list" className="flex max-w-xl flex-col gap-4">
      <AppTabsGroup {...args} />
      {TABS.map((t) => (
        <TabsContent
          key={t.value}
          value={t.value}
          className="text-xs text-bpim-muted"
        >
          {t.label}の中身
        </TabsContent>
      ))}
    </Tabs>
  ),
} satisfies Meta<typeof AppTabsGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Card: Story = {};
export const Flat: Story = { args: { visual: "flat" } };
export const Minimal: Story = { args: { visual: "minimal" } };
export const Underline: Story = { args: { visual: "underline" } };
export const IconOnlyOnMobile: Story = { args: { iconOnly: true } };
