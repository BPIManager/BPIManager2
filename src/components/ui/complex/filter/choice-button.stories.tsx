import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import FilterChoiceButton from "./choice-button";

const meta = { title: "Complex/filter/FilterChoiceButton", component: FilterChoiceButton } satisfies Meta<typeof FilterChoiceButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Choices: Story = {
  args: { selected: false, children: "選択肢" },
  render: function Preview() {
    const [selected, setSelected] = useState("all");
    return <div className="flex flex-wrap gap-2">{[
      { value: "all", label: "すべて" },
      { value: "played", label: "プレイ済み" },
      { value: "today", label: "今日" },
    ].map((item) => <FilterChoiceButton key={item.value} selected={selected === item.value} aria-pressed={selected === item.value} onClick={() => setSelected(item.value)}>{item.label}</FilterChoiceButton>)}</div>;
  },
};
