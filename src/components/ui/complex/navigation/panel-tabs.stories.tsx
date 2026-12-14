import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import PanelTabs from "./panel-tabs";

const meta = {
  title: "Complex/navigation/PanelTabs",
  component: PanelTabs,
} satisfies Meta<typeof PanelTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "通知", value: "notifications", onValueChange: () => {}, items: [{ value: "notifications", label: "通知", panel: "新着通知があります" }, { value: "requests", label: "承認リクエスト", panel: "承認待ちはありません" }] },
  render: function Preview(args) {
    const [value, setValue] = useState(args.value);
    return <PanelTabs {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Story;

export const Pill = { ...Default, args: { ...Default.args, visual: "pill" } } satisfies Story;
export const Flat = { ...Default, args: { ...Default.args, visual: "flat" } } satisfies Story;
export const Minimal = { ...Default, args: { ...Default.args, visual: "minimal" } } satisfies Story;
export const Card = { ...Default, args: { ...Default.args, visual: "card" } } satisfies Story;
