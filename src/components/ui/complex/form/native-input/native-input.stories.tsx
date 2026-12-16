import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import NativeInput from "@/components/ui/complex/form/native-input/native-input";

const meta = {
  title: "Form/NativeInput",
  component: NativeInput,
  args: { type: "range", min: 0, max: 1, step: 0.05, defaultValue: 0.5 },
} satisfies Meta<typeof NativeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Range: Story = {};
export const Radio: Story = {
  render: () => (
    <div className="flex gap-4 text-xs">
      {["AAA", "MAX-"].map((v, i) => (
        <label key={v} className="flex items-center gap-2">
          <NativeInput type="radio" name="goal" defaultChecked={i === 0} />
          {v}
        </label>
      ))}
    </div>
  ),
};
export const NumberField: Story = {
  args: { type: "number", min: 0, max: 100, defaultValue: 30 },
};
