import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SearchField from "@/components/ui/complex/form/search-field/search-field";

const Controlled = ({
  initial = "",
  ...props
}: {
  initial?: string;
  label: string;
  placeholder?: string;
}) => {
  const [value, setValue] = useState(initial);
  return (
    <SearchField
      {...props}
      value={value}
      onChange={setValue}
      className="max-w-sm"
    />
  );
};

const meta = {
  title: "Filter/SearchField",
  component: Controlled,
  args: { label: "楽曲名で検索" },
} satisfies Meta<typeof Controlled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { initial: "冥" } };
export const CustomPlaceholder: Story = {
  args: { label: "ユーザー検索", placeholder: "ユーザー名を入力" },
};
