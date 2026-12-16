import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import AaaTile, {
  type AaaTileStep,
} from "@/components/ui/complex/iidx/aaa-tile/aaa-tile";

const meta = {
  title: "Value/AaaTile",
  component: AaaTile,
  args: {
    step: "near",
    title: "冥",
    difficulty: "A",
    target: { label: "Target", value: "32.10" },
    mine: { label: "My BPI", value: "29.80" },
  },
} satisfies Meta<typeof AaaTile>;

export default meta;
type Story = StoryObj<typeof meta>;

const STEPS: AaaTileStep[] = [
  "none",
  "far",
  "behind",
  "near",
  "even",
  "ahead",
  "wellAhead",
  "top",
];

export const Default: Story = {};
export const Active: Story = { args: { active: true } };
export const Steps: Story = {
  render: (args) => (
    <div className="grid w-[640px] grid-cols-4 gap-2">
      {STEPS.map((step) => (
        <AaaTile key={step} {...args} step={step} title={step} />
      ))}
    </div>
  ),
};
