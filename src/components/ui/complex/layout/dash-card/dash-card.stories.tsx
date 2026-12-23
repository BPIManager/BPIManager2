import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import StatTile from "@/components/ui/complex/data/stat-tile/stat-tile";

const meta = {
  title: "Layout/DashCard",
  component: DashCard,
  args: {
    gap: 4,
    children: (
      <>
        <CardHeader
          title="総合BPIの推移"
          help="バッチごとの総合BPIを表示します。"
        />
        <Text as="p" textStyle="body" tone="muted">
          カードの本文。内側のまとまりは tint で分けます。
        </Text>
        <Grid cols={2} gap={3}>
          <StatTile label="総合BPI" value="42.15" tone="primary" />
          <StatTile label="更新した譜面" value="128" unit="曲" />
        </Grid>
      </>
    ),
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof DashCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 選んでいる状態 */
export const Selected: Story = { args: { selected: true } };
/** 読み込み中 */
export const Pulse: Story = { args: { pulse: true } };
/** まだデータが無い所。追加・作成を促す */
export const Dashed: Story = {
  args: {
    variant: "dashed",
    children: <CardHeader title="スコアを取り込みましょう" />,
  },
};
/** 注意を促す */
export const Warning: Story = {
  args: {
    variant: "warning",
    gap: 2,
    children: (
      <>
        <CardHeader title="BPI の定義が変わりました" />
        <Text as="p" textStyle="body" tone="muted">
          以前の値とは比べられません。
        </Text>
      </>
    ),
  },
};
/** 余白の段。lg・xl は画面幅で広がる */
export const Padding: Story = {
  render: (args) => (
    <Flex direction="col" gap={3}>
      {(["none", "sm", "md", "default", "lg", "xl"] as const).map((padding) => (
        <DashCard key={padding} {...args} padding={padding}>
          <Text textStyle="bodyStrong">{padding}</Text>
        </DashCard>
      ))}
    </Flex>
  ),
};
