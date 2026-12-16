import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import NativeSelect from "@/components/ui/complex/form/native-select/native-select";

const meta = {
  title: "Form/NativeSelect",
  component: NativeSelect,
  args: {
    defaultValue: "1",
    children: [
      <option key="0.5" value="0.5">
        0.5x
      </option>,
      <option key="1" value="1">
        1x
      </option>,
    ],
  },
} satisfies Meta<typeof NativeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
