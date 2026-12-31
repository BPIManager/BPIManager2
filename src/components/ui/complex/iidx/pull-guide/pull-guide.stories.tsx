import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import PullGuide from "./pull-guide";

const meta: Meta<typeof PullGuide> = {
  title: "iidx/PullGuide",
  component: PullGuide,
  args: {
    label: "総合BPI(☆12)",
    value: "38.42",
    toast: {
      title: "スコアを取得しています",
      detail: "☆12（2ページ目）・340曲",
    },
    steps: [
      "いちばん上で、画面を下へ引っ張る",
      "マークが変わったら、指を離す",
      "あとは自動。ほかのページを見ていてもOK",
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
};
export default meta;

export const Default: StoryObj<typeof PullGuide> = {};
