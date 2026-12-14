import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import TextField from "./text-field";

const meta = {
  title: "Complex/form/TextField",
  component: TextField,
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { name: "userName", label: "ユーザー名", value: "DJ SAMPLE", onChange: () => {}, required: true },
  render: function Preview(args) {
    const [value, setValue] = useState(args.value);
    return <TextField {...args} value={value} onChange={setValue} />;
  },
} satisfies Story;
