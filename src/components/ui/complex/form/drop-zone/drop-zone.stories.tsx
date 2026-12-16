import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DropZone from "@/components/ui/complex/form/drop-zone/drop-zone";

const meta = {
  title: "Form/DropZone",
  component: DropZone,
  args: {
    children: (
      <>
        <span className="text-sm font-bold">動画をここに落とす</span>
        <input type="file" className="sr-only" />
      </>
    ),
  },
} satisfies Meta<typeof DropZone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Active: Story = { args: { active: true } };
