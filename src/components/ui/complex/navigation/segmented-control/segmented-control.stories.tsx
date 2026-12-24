import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BarChart2, PieChart } from "lucide-react";
import SegmentedControl, {
  type SegmentedOption,
} from "@/components/ui/complex/navigation/segmented-control/segmented-control";

const PERIODS: SegmentedOption<string | number>[] = [
  { value: "day", label: "日" },
  { value: "week", label: "週" },
  { value: "season", label: "シーズン" },
];

const CHART_TYPES: SegmentedOption<string | number>[] = [
  { value: "bar", label: "棒グラフ", icon: BarChart2 },
  { value: "pie", label: "円グラフ", icon: PieChart },
];

const meta = {
  title: "Navigation/SegmentedControl",
  component: SegmentedControl,
  args: {
    options: PERIODS,
    value: PERIODS[0].value,
    label: "集計期間",
    onChange: () => {},
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <SegmentedControl {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm" } };
export const ExtraSmall: Story = { args: { size: "xs" } };
export const FullWidth: Story = {
  args: { fullWidth: true },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
};
export const IconOnly: Story = {
  args: {
    options: CHART_TYPES,
    value: "bar",
    label: "グラフの種類",
    iconOnly: true,
    size: "sm",
  },
};
export const IconWithLabel: Story = {
  args: { options: CHART_TYPES, value: "bar", label: "グラフの種類" },
};
export const WithDescription: Story = {
  args: {
    fullWidth: true,
    label: "探索の方法",
    value: "fastest",
    options: [
      {
        value: "fastest",
        label: "最短",
        description: "少ない曲で届く組み合わせ",
      },
      { value: "flexible", label: "柔軟", description: "得意な曲を優先する" },
    ],
  },
};
/** 並べきれない選択肢を右端のメニューにまとめる */
export const WithMore: Story = {
  args: {
    fullWidth: true,
    label: "重視する要素",
    options: [
      { value: "total", label: "全体" },
      { value: "scratch", label: "皿複合" },
    ],
    value: "total",
    more: {
      label: "その他",
      options: [
        { value: "chord", label: "同時押し" },
        { value: "jack", label: "縦連" },
      ],
    },
  },
};
/** まとめた中の 1 つを選んでいるとき */
export const WithMorePicked: Story = {
  args: { ...WithMore.args, value: "jack" },
};
