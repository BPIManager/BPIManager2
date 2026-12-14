import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { radar, rivalRadar } from "@/stories/review/dashboard-chart-fixtures";
import BpiRadar from "./bpi-radar";

const meta = { title: "Complex/chart/BpiRadar", component: BpiRadar } satisfies Meta<typeof BpiRadar>;
export default meta;
export const Comparison: StoryObj<typeof meta> = { args: { data: radar, rivalData: rivalRadar } };
