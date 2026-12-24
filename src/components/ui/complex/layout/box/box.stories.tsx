import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Star } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import {
  TEXT_STYLES,
  TONES,
  type TextStyle,
  type Tone,
} from "@/components/ui/complex/layout/box/typography";

const meta = {
  title: "Layout/Box",
  component: Box,
  args: {
    p: 4,
    rounded: "xl",
    border: true,
    borderColor: "bpim-border",
    bg: "bpim-surface",
    children: (
      <Text fontSize="sm" fontWeight="bold" color="bpim-text">
        Box
      </Text>
    ),
  },
} satisfies Meta<typeof Box>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 値は Tailwind のまま（p={4} → p-4、bg="bpim-surface" → bg-bpim-surface） */
export const Basic: Story = {};

/** 並べ方は Flex・Grid と gap。兄弟の間隔は親の gap だけで取る */
export const Layout: Story = {
  render: () => (
    <Flex direction="col" gap={4}>
      <Flex align="center" justify="between" gap={2}>
        <Text fontSize="sm" fontWeight="bold">
          見出し
        </Text>
        <Text fontSize="xs" color="bpim-muted">
          補足
        </Text>
      </Flex>
      <Grid cols={{ base: 2, md: 4 }} gap={2}>
        {[1, 2, 3, 4].map((n) => (
          <Box key={n} p={3} rounded="lg" bg="bpim-surface-2">
            <Text fontFamily="mono" fontSize="lg" fontWeight="black">
              {n}
            </Text>
          </Box>
        ))}
      </Grid>
    </Flex>
  ),
};

/** 列ごとに幅を決める Grid（template）。@2xl は入れ物が広いときの並び */
export const GridTemplate: Story = {
  render: () => (
    <div className="@container">
      <Grid
        template={{
          base: "4rem minmax(0,1fr) 3rem",
          "@2xl": "6rem minmax(0,1fr) 3rem 3rem",
        }}
        gap={2}
      >
        {["譜面", "曲名", "BPI", "比"].map((s) => (
          <Box key={s} p={2} rounded="lg" bg="bpim-surface-2">
            <Text fontSize="xs">{s}</Text>
          </Box>
        ))}
      </Grid>
    </div>
  ),
};

/** 画面幅ごとは { base, md } のオブジェクト、状態ごとは _hover 等 */
export const ResponsiveAndStates: Story = {
  render: () => (
    <Flex
      as="button"
      type="button"
      align="center"
      gap={2}
      px={{ base: 3, md: 4 }}
      py={2}
      rounded="lg"
      border
      borderColor="bpim-border"
      color="bpim-text"
      transition="colors"
      _hover={{ bg: "bpim-overlay" }}
      _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
    >
      <Box as={Star} h={4} w={4} color="bpim-warning" aria-hidden />
      <Text fontSize="sm">お気に入り</Text>
    </Flex>
  ),
};

/** 部品にクラスを渡すときは asChild（props 名がぶつかる要素・部品に使う） */
export const AsChild: Story = {
  render: () => (
    <Box
      asChild
      display="block"
      p={3}
      rounded="lg"
      bg="bpim-primary/10"
      color="bpim-primary"
    >
      <a href="#as-child">リンクにクラスを渡す</a>
    </Box>
  ),
};

/** 余白の段 */
export const Pad: Story = {
  render: () => (
    <Flex direction="col" gap={2}>
      {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((step) => (
        <Flex key={step} align="center" gap={3}>
          <Text w={10} textStyle="caption" tone="muted">
            {step}
          </Text>
          <Box pad={step} bg="bpim-primary/10">
            <Box textStyle="body" bg="bpim-surface">
              pad=&quot;{step}&quot;
            </Box>
          </Box>
        </Flex>
      ))}
    </Flex>
  ),
};

/** 画面側の文字は textStyle（役割）と tone（色の意味）で選ぶ（決定記録 0018） */
export const Typography: Story = {
  render: () => (
    <Flex direction="col" gap={6}>
      <Flex direction="col" gap={2}>
        {(Object.keys(TEXT_STYLES) as TextStyle[]).map((s) => (
          <Flex key={s} align="baseline" gap={4}>
            <Box w={24} shrink={0}>
              <Text textStyle="caption" tone="muted">
                {s}
              </Text>
            </Box>
            <Text textStyle={s} tone="default">
              総合BPI 34.12
            </Text>
          </Flex>
        ))}
      </Flex>
      <Flex wrap="wrap" gap={4}>
        {(Object.keys(TONES) as Tone[]).map((t) => (
          <Text key={t} textStyle="bodyStrong" tone={t}>
            {t}
          </Text>
        ))}
      </Flex>
    </Flex>
  ),
};
