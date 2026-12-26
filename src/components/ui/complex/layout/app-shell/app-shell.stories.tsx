import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell, Home, Menu, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppShell, {
  AppHeader,
} from "@/components/ui/complex/layout/app-shell/app-shell";
import { PageLoader } from "@/components/ui/loading-spinner";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";

const Sidebar = () => (
  <nav className="flex flex-col gap-1 p-2">
    {[Home, Bell, Settings].map((Icon, i) => (
      <span
        key={i}
        className="flex h-10 items-center gap-3 rounded-lg px-2.5 text-bpim-muted"
      >
        <Icon className="h-5 w-5 shrink-0" aria-hidden />
        <span className="truncate text-sm">メニュー {i + 1}</span>
      </span>
    ))}
  </nav>
);

const header = (
  <AppHeader
    menu={
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-label="Open Menu"
      >
        <Menu className="h-5 w-5" />
      </Button>
    }
    actions={
      <Button variant="ghost" size="icon" aria-label="通知">
        <Bell className="h-5 w-5" />
      </Button>
    }
  />
);

const meta = {
  title: "Layout/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  args: {
    sidebar: <Sidebar />,
    sidebarPinned: false,
    sidebarOpen: false,
    header,
    children: (
      <div className="flex flex-col gap-6 p-4">
        <DashCard>
          <CardHeader title="総合BPI" />
        </DashCard>
      </div>
    ),
  },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 触れて開いた状態。本文の上に重なる */
export const Open: Story = { args: { sidebarOpen: true } };
export const Pinned: Story = {
  args: { sidebarPinned: true, sidebarOpen: true },
};
export const Loading: Story = { args: { children: <PageLoader /> } };
