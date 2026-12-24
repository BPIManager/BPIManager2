import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";
import LevelCheckboxes from "@/components/ui/complex/form/level-checkboxes/level-checkboxes";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

const meta = {
  title: "Form/FilterField",
  component: FilterField,
  args: {
    label: "バージョン",
    htmlFor: "story-version",
    children: (
      <Select defaultValue="33">
        <SelectTrigger id="story-version" className="h-9 w-60">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="33">33 Sparkle Shower</SelectItem>
          <SelectItem value="32">32 Pinky Crush</SelectItem>
        </SelectContent>
      </Select>
    ),
  },
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <DashCard padding="md">
        <Story />
      </DashCard>
    ),
  ],
} satisfies Meta<typeof FilterField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** 操作が 1 つに決まらないときは htmlFor を渡さない */
export const Checkboxes: Story = {
  args: {
    label: "レベル",
    htmlFor: undefined,
    children: (
      <LevelCheckboxes levels={[11, 12]} selected={[12]} onToggle={() => {}} />
    ),
  },
};
