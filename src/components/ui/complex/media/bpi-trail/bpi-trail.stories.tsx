import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import BpiTrail from "@/components/ui/complex/media/bpi-trail/bpi-trail";

const meta = {
  title: "Media/BpiTrail",
  component: BpiTrail,
  args: {
    points: [32.4, 32.7, 33.3, 33.3, 34.6, 35.1, 36.4, 37.2, 38.42].map(
      (bpi, time) => ({ time, bpi }),
    ),
  },
  decorators: [
    (Story) => (
      <div className="relative isolate overflow-hidden rounded-xl bg-bpim-primary p-10 text-4xl font-bold on-primary">
        <Story />
        38.42
      </div>
    ),
  ],
} satisfies Meta<typeof BpiTrail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 総合BPIが動いていないときは、中ほどの平らな線 */
export const Flat: Story = {
  args: {
    points: [
      { time: 0, bpi: 38.42 },
      { time: 1, bpi: 38.42 },
    ],
  },
};
