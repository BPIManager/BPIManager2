import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import VirtualList from "./virtual-list";
import Text from "@/components/ui/complex/typography/text";

const meta = { title: "Complex/list/VirtualList" } satisfies Meta;
export default meta;

export const Default: StoryObj<typeof meta> = {
  render: () => (
    <div className="h-60">
      <VirtualList
        items={Array.from({ length: 240 }, (_, i) => i + 1)}
        rowHeight={36}
        renderItem={(rank) => (
          <Text
            variant="inherit"
            as="p"
            className="border-b border-bpim-border p-2 text-sm"
          >
            #{rank}
          </Text>
        )}
      />
    </div>
  ),
};
