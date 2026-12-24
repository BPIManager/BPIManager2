import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Swatch, {
  type SwatchTone,
} from "@/components/ui/complex/data/swatch/swatch";

const meta = {
  title: "Data/Swatch",
  component: Swatch,
  args: { paint: "primary", h: 4, w: 4 },
} satisfies Meta<typeof Swatch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const TONES: SwatchTone[] = [
  "primary",
  "primarySoft",
  "success",
  "warning",
  "danger",
  "info",
  "muted",
  "track",
  "rule",
];

/** 凡例の点と、進み具合のバー */
export const Tones: Story = {
  render: () => (
    <Flex direction="col" gap={3}>
      {TONES.map((t) => (
        <Flex key={t} align="center" gap={2}>
          <Swatch paint={t} h={2.5} w={2.5} />
          <Swatch paint={t} shape="bar" h={2} w={24} />
          <Text textStyle="caption" tone="muted">
            {t}
          </Text>
        </Flex>
      ))}
    </Flex>
  ),
};
