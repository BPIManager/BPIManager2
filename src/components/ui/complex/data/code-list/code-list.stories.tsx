import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CodeList from "@/components/ui/complex/data/code-list/code-list";

const meta = {
  title: "Data/CodeList",
  component: CodeList,
  args: {
    items: [
      { code: "search_songs", description: "曲名・難易度・レベルで曲を探す" },
      {
        code: "get_hit_patterns",
        description:
          "1譜面について、ランダムの当たり配置の上位と、当たりの見分け方、判別できる小節を調べる",
      },
    ],
  },
} satisfies Meta<typeof CodeList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
