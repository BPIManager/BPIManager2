import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import BpiPoster from "./bpi-poster";

const meta = {
  title: "IIDX/BpiPoster",
  component: BpiPoster,
  args: {
    label: "総合BPI(☆12)",
    bpi: 38.42,
    scale: { min: "0 アリーナA帯の平均", max: "100 世界記録" },
  },
} satisfies Meta<typeof BpiPoster>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Growth: Story = { args: { prevBpi: 35.2 } };
export const Negative: Story = { args: { bpi: -8.4 } };
