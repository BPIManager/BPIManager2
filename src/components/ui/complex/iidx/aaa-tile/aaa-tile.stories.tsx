import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import AaaTile, {
  type AaaTileStep,
} from "@/components/ui/complex/iidx/aaa-tile/aaa-tile";

const meta = {
  title: "IIDX/AaaTile",
  component: AaaTile,
  args: {
    step: "near",
    title: "冥",
    difficulty: "A",
    gap: "-2.30",
    target: { label: "目標", value: "32.10" },
    mine: { label: "あなた", value: "29.80" },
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
