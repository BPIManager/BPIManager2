import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import RiseIn from "@/components/ui/complex/media/rise-in/rise-in";

const meta = {
  title: "Media/RiseIn",
  component: RiseIn,
  render: () => (
    <div className="flex flex-col gap-2">
      {["総合BPI", "最近の更新", "DJRANK 分布"].map((name, i) => (
        <RiseIn key={name} index={i}>
          <p className="rounded-xl border border-bpim-border bg-bpim-surface p-4 text-xs">
            {name}
          </p>
        </RiseIn>
      ))}
    </div>
  ),
} satisfies Meta<typeof RiseIn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
