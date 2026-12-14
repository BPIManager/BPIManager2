import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { House, ListMusic, Trophy } from "lucide-react";
import AppNavigation from "./app-navigation";

const meta = {
  title: "Complex/app/AppNavigation",
  component: AppNavigation,
} satisfies Meta<typeof AppNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "メインメニュー", currentHref: "/", groups: [{ label: "スコア", items: [{ label: "ダッシュボード", href: "/", icon: House }, { label: "スコア一覧", href: "/my", icon: ListMusic }, { label: "ランキング", href: "/ranking/global", icon: Trophy }] }] },
} satisfies Story;
