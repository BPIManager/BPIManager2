import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChartLine, ListOrdered, Users } from "lucide-react";
import {
  AppTabsGroup,
  AppTabsList,
  AppTabsTrigger,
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
/** ページを移るタブは href を渡す */
export const Links: Story = {
  args: {
    visual: "underline",
    tabs: TABS.map((t) => ({ ...t, href: `#${t.value}` })),
  },
};
/** 項目ごとに出し分けるときは List と Trigger を直接並べる */
export const ListAndTrigger: Story = {
  render: () => (
    <Tabs defaultValue="up">
      <AppTabsList visual="minimal" cols={3}>
        <AppTabsTrigger visual="minimal" value="up">
          更新 12
        </AppTabsTrigger>
        <AppTabsTrigger visual="minimal" value="new">
          初プレイ 3
        </AppTabsTrigger>
        <AppTabsTrigger visual="minimal" value="lost" disabled>
          抜かれた 0
        </AppTabsTrigger>
      </AppTabsList>
    </Tabs>
  ),
};
