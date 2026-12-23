import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SongTendencyBar from "@/components/ui/complex/iidx/song-tendency-bar/song-tendency-bar";

const meta = {
  title: "IIDX/SongTendencyBar",
  component: SongTendencyBar,
  args: {
    exScore: 4220,
    tendency: {
      label: "皿複合",
      ratio: 0.72,
      predicted: { exScore: 4251, low: 4200, high: 4300, top: 4350, bpi: 34.1 },
    },
  },
  decorators: [
    (Story) => (
      <div className="@container max-w-2xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SongTendencyBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 未プレイ。伸びしろは出せない */
export const NoPlay: Story = { args: { exScore: null } };
export const WithoutPredicted: Story = { args: { withPredicted: false } };
