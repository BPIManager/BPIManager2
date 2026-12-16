import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface, {
  type SurfaceVariant,
} from "@/components/ui/complex/layout/surface/surface";

const meta = {
  title: "Layout/Surface",
  component: Surface,
} satisfies Meta<typeof Surface>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIANTS: SurfaceVariant[] = [
  "inset",
  "outline",
  "tint",
  "sunken",
  "plain",
  "raised",
  "dashed",
  "floating",
  "ghost",
  "listHeader",
  "divided",
  "striped",
  "callout",
  "media",
  "accent",
  "success",
  "warning",
  "danger",
];

/** カードの内側の面。variant で塗りと枠、padding で余白を選ぶ */
export const Variants: Story = {
  render: () => (
    <DashCard gap={3}>
      {VARIANTS.map((v) => (
        <Surface key={v} variant={v} padding="md">
          <Text textStyle="bodyStrong" tone="default">
            {v}
          </Text>
        </Surface>
      ))}
    </DashCard>
  ),
};

/** 余白の段と形 */
export const PaddingAndShape: Story = {
  render: () => (
    <Flex wrap="wrap" align="center" gap={3}>
      <Surface variant="accent" padding="xs" shape="pill">
        <Text textStyle="label" tone="primary">
          xs pill
        </Text>
      </Surface>
      <Surface padding="sm">
        <Text textStyle="body">sm</Text>
      </Surface>
      <Surface padding="md">
        <Text textStyle="body">md</Text>
      </Surface>
      <Surface padding="lg">
        <Text textStyle="body">lg</Text>
      </Surface>
      <Surface padding="xl" interactive>
        <Text textStyle="body">xl interactive</Text>
      </Surface>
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
