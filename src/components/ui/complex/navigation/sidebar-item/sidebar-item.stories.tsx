import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Home } from "lucide-react";
import SidebarItem, {
  SidebarLabel,
  SidebarReveal,
} from "@/components/ui/complex/navigation/sidebar-item/sidebar-item";
import { Badge } from "@/components/ui/badge";

const meta = {
  title: "Navigation/SidebarItem",
  component: SidebarItem,
  args: {
    children: (
      <span className="flex w-full items-center gap-3">
        <Home className="h-5 w-5" />
        ホーム
      </span>
    ),
  },
  decorators: [
    (Story) => (
      <div className="group/sidebar w-56">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidebarItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Active: Story = { args: { active: true } };
export const Nested: Story = { args: { indent: "nested" } };
export const Unavailable: Story = { args: { unavailable: true } };
export const Section: Story = { args: { section: true } };

/** 畳んだサイドバー。触れると文字と札が出る */
export const Collapsed: Story = {
  args: {
    children: (
      <span className="flex w-full items-center gap-3">
        <Home className="h-5 w-5" />
        <SidebarLabel expanded={false}>ホーム</SidebarLabel>
        <SidebarReveal expanded={false}>
          <Badge variant="info" size="sm">
            BETA
          </Badge>
        </SidebarReveal>
      </span>
    ),
  },
};
