import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LayoutDashboard, Music } from "lucide-react";
import LinkTabs from "./link-tabs";

const meta = {
  title: "Complex/navigation/LinkTabs",
  component: LinkTabs,
} satisfies Meta<typeof LinkTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: {
    label: "ライバルのプロフィール",
    currentHref: "/rivals/sample",
    items: [
      { label: "概要", href: "/rivals/sample", icon: LayoutDashboard },
      { label: "スコア", href: "/rivals/sample/scores/34", icon: Music },
    ],
  },
} satisfies Story;
