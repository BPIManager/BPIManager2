import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

const meta = {
  title: "Filter/FilterField",
  component: FilterField,
  args: { label: "バージョン", children: null },
  parameters: { layout: "padded" },
  render: () => (
    <DashCard padding="md" className="flex max-w-3xl flex-wrap gap-6">
      <FilterField label="バージョン" htmlFor="story-version" className="w-60">
        <Select defaultValue="33">
          <SelectTrigger id="story-version" className="h-9 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="33">33 Sparkle Shower</SelectItem>
            <SelectItem value="32">32 Pinky Crush</SelectItem>
          </SelectContent>
        </Select>
      </FilterField>
      <FilterField label="難易度">
        <div className="flex h-9 items-center gap-4">
          {["H", "A", "L"].map((d) => (
            <div key={d} className="flex items-center gap-2">
              <Checkbox id={`story-diff-${d}`} defaultChecked />
              <Label htmlFor={`story-diff-${d}`} className="text-xs font-bold">
                {d}
              </Label>
            </div>
          ))}
        </div>
      </FilterField>
    </DashCard>
  ),
} satisfies Meta<typeof FilterField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
