import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import StepList from "@/components/ui/complex/data/step-list/step-list";

const meta = {
  title: "Data/StepList",
  component: StepList,
  args: {
    steps: [
      "公式サイトにログインします",
      "スコアデータのページを開きます",
      "ブックマークレットを実行します",
    ],
  },
} satisfies Meta<typeof StepList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
