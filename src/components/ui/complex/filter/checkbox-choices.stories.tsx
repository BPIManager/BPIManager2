import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { BPI_DIFFICULTY_OPTIONS } from "@/constants/iidx/bpiDifficulties";
import CheckboxChoices from "./checkbox-choices";

const meta = {
  title: "Complex/filter/CheckboxChoices",
  component: CheckboxChoices,
} satisfies Meta<typeof CheckboxChoices>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Difficulties = {
  args: {
    label: "難易度",
    options: BPI_DIFFICULTY_OPTIONS,
    selected: ["ANOTHER"],
    onToggle: () => {},
  },
  render: function Preview(args) {
    const [selected, setSelected] = useState(args.selected ?? []);
    return (
      <CheckboxChoices
        {...args}
        selected={selected}
        onToggle={(value) =>
          setSelected((current) =>
            current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
          )
        }
      />
    );
  },
} satisfies Story;
