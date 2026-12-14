import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import SearchField from "./search-field";

const meta = {
  title: "Complex/filter/SearchField",
  component: SearchField,
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "ライバル検索", placeholder: "ユーザー名・IIDX ID", value: "", onChange: () => {} },
  render: function Preview(args) {
    const [value, setValue] = useState(args.value);
    return <SearchField {...args} value={value} onChange={setValue} />;
  },
} satisfies Story;

export const Pending = {
  ...Default,
  args: { ...Default.args, label: "????", placeholder: "??????", pending: true },
} satisfies Story;
