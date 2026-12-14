import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import SegmentedControl from "./segmented-control";

const meta = {
  title: "Complex/filter/SegmentedControl",
  component: SegmentedControl,
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "集計期間", value: "week", options: [{ value: "week", label: "週別" }, { value: "month", label: "月別" }, { value: "version", label: "バージョン別" }], onValueChange: () => {} },
  render: function Preview(args) {
    const [value, setValue] = useState(args.value);
    return <SegmentedControl {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Story;
