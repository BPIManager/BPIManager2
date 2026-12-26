import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import LiveTrail from "@/components/ui/complex/media/live-trail/live-trail";

const toPoints = (values: number[]) =>
  values.map((bpi, time) => ({ time, bpi }));
const SETS = [
  toPoints([32.4, 32.7, 33.3, 33.3, 34.6, 35.1, 36.4, 37.2, 38.42]),
  toPoints([42.1, 42.6, 42.6, 43.4, 43.5, 44.1, 44.86]),
];

const meta = {
  title: "Media/LiveTrail",
  component: LiveTrail,
  args: { points: SETS[0] },
  decorators: [
    (Story) => (
      <div className="relative isolate h-50 overflow-hidden rounded-xl bg-bpim-primary p-4 on-primary">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LiveTrail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 値が替わると、描き直さずに高さだけが動く */
export const Changing: Story = {
  render: function Render() {
    const [i, setI] = useState(0);
    return (
      <>
        <LiveTrail points={SETS[i]} />
        <Button variant="outline" onClick={() => setI(1 - i)}>
          値を替える
        </Button>
      </>
    );
  },
};
