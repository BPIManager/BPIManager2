import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SectionOrderEditor from "@/components/ui/complex/user/section-order-editor/section-order-editor";

const meta = {
  title: "User/SectionOrderEditor",
  component: SectionOrderEditor,
  args: {
    items: [
      { key: "trophies", label: "トロフィー", visible: true },
      { key: "activity", label: "活動カレンダー", visible: true },
      { key: "radar", label: "レーダー", visible: false },
      { key: "tower", label: "IIDX Tower", visible: true },
    ],
    onChange: () => {},
    labels: { reorder: "並び替え" },
  },
  render: function Render(args) {
    const [items, setItems] = useState(args.items);
    return (
      <div className="max-w-md">
        <SectionOrderEditor {...args} items={items} onChange={setItems} />
      </div>
    );
  },
} satisfies Meta<typeof SectionOrderEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
