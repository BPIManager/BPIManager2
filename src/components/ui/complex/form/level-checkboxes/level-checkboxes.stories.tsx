import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import LevelCheckboxes from "@/components/ui/complex/form/level-checkboxes/level-checkboxes";

const meta = {
  title: "Form/LevelCheckboxes",
  component: LevelCheckboxes,
  args: { levels: [10, 11, 12], selected: [12], onToggle: () => {} },
  render: function Render(args) {
    const [selected, setSelected] = useState(args.selected);
    return (
      <LevelCheckboxes
        {...args}
        selected={selected}
        onToggle={(l) =>
          setSelected((prev) =>
            prev.includes(l) ? prev.filter((v) => v !== l) : [...prev, l],
          )
        }
      />
    );
  },
} satisfies Meta<typeof LevelCheckboxes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
