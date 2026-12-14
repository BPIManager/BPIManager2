import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import FilterField from "./filter-field";

const meta = { title: "Complex/filter/FilterField", component: FilterField } satisfies Meta<typeof FilterField>;
export default meta;

export const Default: StoryObj<typeof meta> = {
  args: { label: "レベル", children: <Label><Checkbox defaultChecked /> ☆12</Label> },
};
