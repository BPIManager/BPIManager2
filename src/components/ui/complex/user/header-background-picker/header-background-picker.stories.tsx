import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import HeaderBackgroundPicker from "@/components/ui/complex/user/header-background-picker/header-background-picker";
import type { HeaderBackground } from "@/types/users/headerBackground";

const labels = {
  none: "なし",
  color: "単色",
  gradient: "グラデーション",
  image: "画像",
  change: "画像を変更",
};

const Stateful = ({ initial }: { initial: HeaderBackground | null }) => {
  const [value, setValue] = useState(initial);
  return (
    <div className="max-w-md">
      <HeaderBackgroundPicker
        value={value}
        onChange={setValue}
        onPickImage={() => undefined}
        name="森亜るるか"
        avatar={
          <Avatar frame="raised" className="h-full w-full">
            <AvatarFallback>森亜</AvatarFallback>
          </Avatar>
        }
        labels={labels}
      />
    </div>
  );
};

const meta = {
  title: "User/HeaderBackgroundPicker",
  component: Stateful,
  args: { initial: null },
} satisfies Meta<typeof Stateful>;

export default meta;
type Story = StoryObj<typeof meta>;

export const None: Story = {};
export const Color: Story = {
  args: { initial: { type: "color", value: "#fde047" } },
};
export const Gradient: Story = {
  args: { initial: { type: "gradient", value: "ocean" } },
};
