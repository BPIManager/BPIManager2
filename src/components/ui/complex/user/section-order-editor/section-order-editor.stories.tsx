import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SectionOrderEditor, {
  type SectionOrderItem,
} from "@/components/ui/complex/user/section-order-editor/section-order-editor";

const Stateful = ({ initial }: { initial: SectionOrderItem<string>[] }) => {
  const [items, setItems] = useState(initial);
  return (
    <div className="max-w-md">
      <SectionOrderEditor
        items={items}
        onChange={setItems}
        labels={{ reorder: "並び替え" }}
      />
    </div>
  );
};

const meta = {
  title: "User/SectionOrderEditor",
  component: Stateful,
  args: {
    initial: [
      { key: "trophies", label: "トロフィー", visible: true },
      { key: "activity", label: "活動カレンダー", visible: true },
      { key: "radar", label: "レーダー", visible: false },
      { key: "tower", label: "IIDX Tower", visible: true },
    ],
  },
} satisfies Meta<typeof Stateful>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
