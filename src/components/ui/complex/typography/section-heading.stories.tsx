import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SectionHeading from "./section-heading";
import Text from "./text";
import { Stack } from "@/components/ui/complex/layout/layout";

const meta = {
  title: "Complex/typography/SectionHeading",
  component: SectionHeading,
  argTypes: {
    as: { control: "select", options: ["h2", "h3", "h4"] },
    variant: { control: "select", options: ["default", "eyebrow"] },
  },
} satisfies Meta<typeof SectionHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { as: "h3", variant: "default", children: "譜面の要素" },
} satisfies Story;

export const Eyebrow = {
  args: { as: "h3", variant: "eyebrow", children: "BPI DISTRIBUTION" },
} satisfies Story;

export const InContext = {
  args: { as: "h3", variant: "default", children: "見出しの例" },
  render: () => (
    <Stack asChild gap="3xl">
      <div className="max-w-md">
        <Stack asChild gap="lg">
          <section className="rounded-lg border border-bpim-border bg-bpim-surface p-4">
            <SectionHeading as="h2">予想スコア</SectionHeading>
            <Text as="p" variant="inherit" size="sm" color="muted">
              セクションの説明や値を組み合わせます。
            </Text>
          </section>
        </Stack>
        <Stack asChild gap="lg">
          <section className="rounded-lg border border-bpim-border bg-bpim-surface p-4">
            <SectionHeading as="h3" variant="eyebrow">
              BPI DISTRIBUTION
            </SectionHeading>
            <Text as="p" variant="inherit" size="sm" color="muted">
              控えめな見出しを使うチャートの例です。
            </Text>
          </section>
        </Stack>
      </div>
    </Stack>
  ),
} satisfies Story;
