import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import WidgetGrid, {
  WidgetColumns,
} from "@/components/ui/complex/layout/widget-grid/widget-grid";

const meta = {
  title: "Layout/WidgetGrid",
  component: WidgetGrid,
  args: { cols: 2 },
  parameters: { layout: "padded" },
  render: (args) => (
    <WidgetColumns aside={<DashCard>右の列</DashCard>}>
      <WidgetGrid {...args}>
        <DashCard>半分</DashCard>
        <DashCard>半分</DashCard>
        <DashCard className="col-span-full">全幅</DashCard>
      </WidgetGrid>
    </WidgetColumns>
  ),
} satisfies Meta<typeof WidgetGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const OneColumn: Story = { args: { cols: 1 } };
