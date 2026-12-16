import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import FocusPulse from "@/components/ui/complex/media/focus-pulse/focus-pulse";

const meta = {
  title: "Media/FocusPulse",
  component: FocusPulse,
  args: {
    children: (
      <rect
        x={4}
        y={4}
        width={72}
        height={32}
        className="fill-bpim-primary stroke-bpim-primary"
        fillOpacity={0.2}
        strokeWidth={3}
      />
    ),
  },
  decorators: [
    (Story) => (
      <svg width={80} height={40}>
        <Story />
      </svg>
    ),
  ],
} satisfies Meta<typeof FocusPulse>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
