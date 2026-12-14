import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { radar, rivalRadar } from "@/stories/review/dashboard-chart-fixtures";
import MiniBpiRadar from "./mini-bpi-radar";

const meta = { title: "Complex/chart/MiniBpiRadar", component: MiniBpiRadar } satisfies Meta<typeof MiniBpiRadar>;
export default meta;
export const Comparison: StoryObj<typeof meta> = {
  args: { data: radar, rivalData: rivalRadar },
  render: (args) => <div className="size-30"><MiniBpiRadar {...args} /></div>,
};
