import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CalendarDay from "@/components/ui/complex/navigation/calendar-day/calendar-day";

const meta = {
  title: "Navigation/CalendarDay",
  component: CalendarDay,
  args: {
    day: 12,
    active: true,
    selected: false,
    today: false,
    onClick: () => {},
  },
  decorators: [
    (Story) => (
      <div className="w-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CalendarDay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = {};
export const Inactive: Story = { args: { active: false } };
export const Today: Story = { args: { today: true } };
export const Selected: Story = { args: { selected: true } };
