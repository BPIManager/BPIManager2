import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import LampBar from "@/components/ui/complex/iidx/lamp-bar/lamp-bar";

const meta = {
  title: "Value/LampBar",
  component: LampBar,
  args: { clearState: "HARD CLEAR", placement: "inline" },
} satisfies Meta<typeof LampBar>;

export default meta;
type Story = StoryObj<typeof meta>;

const LAMPS = [
  "NO PLAY",
  "FAILED",
  "ASSIST CLEAR",
  "EASY CLEAR",
  "CLEAR",
  "HARD CLEAR",
  "EX HARD CLEAR",
  "FULLCOMBO CLEAR",
];

export const Default: Story = {};
export const AllLamps: Story = {
  render: () => (
    <div className="flex w-72 flex-col">
      {LAMPS.map((lamp) => (
        <div
          key={lamp}
          className="relative border-b border-bpim-border py-2 pl-4 text-xs text-bpim-text"
        >
          <LampBar clearState={lamp} />
          {lamp}
        </div>
      ))}
      <div className="relative py-2 pl-4 text-xs text-bpim-text">
        <LampBar accent="warning" />
        accent=warning
      </div>
    </div>
  ),
};
