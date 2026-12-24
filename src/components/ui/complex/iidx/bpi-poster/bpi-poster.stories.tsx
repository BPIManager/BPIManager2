import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import BpiPoster from "./bpi-poster";

const meta = {
  title: "IIDX/BpiPoster",
  component: BpiPoster,
  args: {
    label: "総合BPI(☆12)",
    bpi: 38.42,
  },
} satisfies Meta<typeof BpiPoster>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Growth: Story = { args: { prevBpi: 35.2 } };
export const Trail: Story = {
  args: {
    prevBpi: 38.21,
    trail: [32.4, 33.3, 34.6, 35.1, 36.4, 38.42].map((bpi, time) => ({
      time,
      bpi,
    })),
  },
};
export const Negative: Story = { args: { bpi: -8.4 } };
