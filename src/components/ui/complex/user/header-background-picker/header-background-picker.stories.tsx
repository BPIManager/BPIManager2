import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import HeaderBackgroundPicker from "@/components/ui/complex/user/header-background-picker/header-background-picker";

const labels = {
  none: "なし",
  color: "単色",
  gradient: "グラデーション",
  image: "画像",
  change: "画像を変更",
};

const meta = {
  title: "User/HeaderBackgroundPicker",
  component: HeaderBackgroundPicker,
  args: {
    value: null,
    onChange: () => {},
    onPickImage: () => {},
    name: "森亜るるか",
    avatar: (
      <Avatar frame="raised" className="h-full w-full">
        <AvatarFallback>森亜</AvatarFallback>
      </Avatar>
    ),
    labels,
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="max-w-md">
        <HeaderBackgroundPicker {...args} value={value} onChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof HeaderBackgroundPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const None: Story = {};
export const Color: Story = {
  args: { value: { type: "color", value: "#fde047" } },
};
export const Gradient: Story = {
  args: { value: { type: "gradient", value: "ocean" } },
};
