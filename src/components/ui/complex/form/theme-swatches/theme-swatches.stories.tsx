import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ThemeSwatches from "@/components/ui/complex/form/theme-swatches/theme-swatches";

const THEMES = [
  { id: "dark-blue", label: "Dark Blue" },
  { id: "dark-green", label: "Dark Green" },
  { id: "dark-pink", label: "Dark Pink" },
  { id: "light-rose", label: "Light Rose" },
];

const meta = {
  title: "Form/ThemeSwatches",
  component: ThemeSwatches<string>,
  args: {
    label: "画像の色",
    themes: THEMES,
    value: "dark-blue",
    onChange: () => {},
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <ThemeSwatches {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof ThemeSwatches<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
