import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Home } from "lucide-react";
import SidebarItem from "@/components/ui/complex/navigation/sidebar-item/sidebar-item";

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
