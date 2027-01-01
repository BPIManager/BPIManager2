import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import ActionSteps from "./action-steps";

const meta: Meta<typeof ActionSteps> = {
  title: "Data/ActionSteps",
  component: ActionSteps,
  args: {
    steps: [
      {
        title: "公式サイトのCSVページを開く",
        text: "e-AMUSEMENTにログインした状態で開きます。",
        done: true,
        action: (
          <Button size="cta" variant="secondary">
            公式サイトを開く
          </Button>
        ),
      },
      {
        title: "CSVをすべてコピーする",
        text: "途中で切れないよう、全文を選んでコピーします。",
      },
    ],
  },
};
export default meta;

export const Default: StoryObj<typeof ActionSteps> = {};
