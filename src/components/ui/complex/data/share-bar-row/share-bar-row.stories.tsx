import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ShareBarRow from "@/components/ui/complex/data/share-bar-row/share-bar-row";

const meta = {
  title: "Data/ShareBarRow",
  component: ShareBarRow,
  args: { label: "皿複合", percent: 32 },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ShareBarRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 主な要素 */
export const Emphasis: Story = {
  args: { label: "物量", percent: 58, emphasis: true },
};
