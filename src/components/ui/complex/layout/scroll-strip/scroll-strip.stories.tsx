import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ScrollStrip from "@/components/ui/complex/layout/scroll-strip/scroll-strip";

const meta = {
  title: "Layout/ScrollStrip",
  component: ScrollStrip,
  args: {
    children: (
      <div className="flex w-[720px] gap-2">
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i} className="h-10 w-10 shrink-0 rounded bg-bpim-overlay" />
        ))}
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrollStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
