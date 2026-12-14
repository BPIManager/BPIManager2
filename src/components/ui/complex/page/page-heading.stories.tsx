import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Music } from "lucide-react";
import PageHeading from "./page-heading";

const meta = {
  title: "Complex/page/PageHeading",
  component: PageHeading,
} satisfies Meta<typeof PageHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { title: "楽曲一覧", description: "曲名や難易度から譜面を探せます。", icon: Music },
} satisfies Story;
