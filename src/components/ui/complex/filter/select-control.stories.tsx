import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import FilterField from "./filter-field";
import SelectControl from "./select-control";

const meta = {
  title: "Complex/filter/SelectControl",
  component: SelectControl,
} satisfies Meta<typeof SelectControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Version = {
  args: {
    label: "バージョン",
    placeholder: "バージョンを選択",
    value: "",
    options: [
      { value: "34", label: "34" },
      { value: "33", label: "33" },
      { value: "32", label: "32", disabled: true },
    ],
  },
  render: function Preview(args) {
    const [value, setValue] = useState(args.value);
    return (
      <FilterField label={args.label ?? "バージョン"}>
        <SelectControl {...args} value={value} onValueChange={setValue} />
      </FilterField>
    );
  },
} satisfies Story;
