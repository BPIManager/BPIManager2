import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SlideSheet from "./slide-sheet";

const meta: Meta<typeof SlideSheet> = {
  title: "Overlay/SlideSheet",
  component: SlideSheet,
  args: {
    open: true,
    title: "BPIM2でできること",
    labels: {
      skip: "スキップ",
      prev: "前へ",
      next: "次へ",
      done: "はじめる",
    },
    slides: ["ダッシュボード", "楽曲一覧", "ライバル"].map((label) => ({
      id: label,
      label,
      title: `${label}の紹介`,
      text: "何ができるかを短く伝える説明。",
      render: () => <div className="h-60 rounded-xl bg-bpim-bg" />,
    })),
  },
};
export default meta;

export const Default: StoryObj<typeof SlideSheet> = {};
