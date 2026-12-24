import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface, {
  SURFACE_SHAPES,
  SURFACE_VARIANTS,
} from "@/components/ui/complex/layout/surface/surface";

const meta = {
  title: "Layout/Surface",
  component: Surface,
  args: {
    variant: "inset",
    padding: "md",
    children: <Text textStyle="body">カードの内側の面</Text>,
  },
} satisfies Meta<typeof Surface>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 1 枚だけを Controls で変えて確かめる */
export const Default: Story = {};

/** カードの内側の面。variant で塗りと枠、padding で余白を選ぶ */
export const Variants: Story = {
  render: () => (
    <DashCard gap={3}>
      {SURFACE_VARIANTS.map((v) => (
        <Surface key={v} variant={v} padding="md">
          <Text textStyle="bodyStrong" tone="default">
            {v}
          </Text>
        </Surface>
      ))}
    </DashCard>
  ),
};

/** 余白の段 */
export const Padding: Story = {
  render: () => (
    <Flex wrap="wrap" align="center" gap={3}>
      {(["none", "xs", "sm", "md", "lg", "xl"] as const).map((padding) => (
        <Surface key={padding} padding={padding}>
          <Text textStyle="body">{padding}</Text>
        </Surface>
      ))}
    </Flex>
  ),
};

/** 角の形 */
export const Shapes: Story = {
  render: () => (
    <Flex wrap="wrap" align="center" gap={3}>
      {SURFACE_SHAPES.map((shape) => (
        <Surface
          key={shape}
          variant="accent"
          shape={shape}
          display="flex"
          align="center"
          justify="center"
          h={20}
          w={20}
        >
          <Text textStyle="caption">{shape}</Text>
        </Surface>
      ))}
    </Flex>
  ),
};

/** 並んだ選択肢の 1 つを選んでいる状態 */
export const Selected: Story = {
  render: () => (
    <Flex gap={3}>
      {[true, false].map((selected) => (
        <Surface
          key={String(selected)}
          as="button"
          type="button"
          variant="outline"
          padding="md"
          interactive
          selected={selected}
        >
          <Text textStyle="body">{selected ? "選択中" : "未選択"}</Text>
        </Surface>
      ))}
    </Flex>
  ),
};

/** 一覧の行に状態の塗りを重ねる */
export const Tints: Story = {
  render: () => (
    <Flex direction="col">
      {(
        [
          "none",
          "success",
          "danger",
          "alert",
          "self",
          "highlight",
          "virtual",
        ] as const
      ).map((tint) => (
        <Surface key={tint} variant="divided" padding="md" tint={tint}>
          <Text textStyle="body">{tint}</Text>
        </Surface>
      ))}
    </Flex>
  ),
};
