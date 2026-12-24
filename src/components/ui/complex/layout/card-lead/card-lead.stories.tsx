import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import DashCard, {
  type CardHue,
} from "@/components/ui/complex/layout/dash-card/dash-card";

const HUES: CardHue[] = [
  "growth",
  "activity",
  "rank",
  "bpi",
  "version",
  "rival",
  "radar",
  "goal",
  "arena",
];

const meta = {
  title: "Layout/CardLead",
  component: CardLead,
  args: {
    title: "DJRANK 分布",
    description: "1目盛り 20曲",
    figure: { value: "124", unit: "曲", label: "AAA以上", sub: "415曲中 30%" },
  },
} satisfies Meta<typeof CardLead>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Hues: Story = {
  render: (args) => (
    <div className="grid gap-4 md:grid-cols-3">
      {HUES.map((hue) => (
        <DashCard key={hue} hue={hue} gap={4}>
          <CardLead {...args} title={hue} />
          <div className="text-bpim-primary">
            <SegmentGauge segments={20} value={0.6} />
          </div>
        </DashCard>
      ))}
    </div>
  ),
};
