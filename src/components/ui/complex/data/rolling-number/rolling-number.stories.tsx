import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import { Button } from "@/components/ui/button";

const meta = {
  title: "Data/RollingNumber",
  component: RollingNumber,
  args: { value: "38.42", className: "text-4xl font-black" },
} satisfies Meta<typeof RollingNumber>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Negative: Story = { args: { value: "-15.00" } };
export const Changing: Story = {
  render: function Render(args) {
    const [index, setIndex] = useState(0);
    const values = ["38.42", "40.73", "9.86", "112.05"];
    return (
      <div className="flex flex-col items-start gap-4">
        <RollingNumber {...args} value={values[index]} />
        <Button onClick={() => setIndex((index + 1) % values.length)}>
          値を変える
        </Button>
      </div>
    );
  },
};
