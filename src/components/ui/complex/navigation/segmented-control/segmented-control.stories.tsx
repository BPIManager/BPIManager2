import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BarChart2, PieChart } from "lucide-react";
import SegmentedControl, {
  type SegmentedOption,
} from "@/components/ui/complex/navigation/segmented-control/segmented-control";

const PERIODS: SegmentedOption<string>[] = [
  { value: "day", label: "日" },
  { value: "week", label: "週" },
  { value: "season", label: "シーズン" },
];

const CHART_TYPES: SegmentedOption<string>[] = [
  { value: "bar", label: "棒グラフ", icon: BarChart2 },
  { value: "pie", label: "円グラフ", icon: PieChart },
];

const Controlled = (
  props: Omit<
    React.ComponentProps<typeof SegmentedControl<string>>,
    "value" | "onChange"
  >,
) => {
  const [value, setValue] = useState(props.options[0].value);
  return <SegmentedControl {...props} value={value} onChange={setValue} />;
};

const meta = {
  title: "Navigation/SegmentedControl",
  component: Controlled,
  args: { options: PERIODS, label: "集計期間" },
} satisfies Meta<typeof Controlled>;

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
    label: "グラフの種類",
    iconOnly: true,
    size: "sm",
  },
};
export const IconWithLabel: Story = {
  args: { options: CHART_TYPES, label: "グラフの種類" },
};
export const WithDescription: Story = {
  args: {
    fullWidth: true,
    label: "探索の方法",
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
