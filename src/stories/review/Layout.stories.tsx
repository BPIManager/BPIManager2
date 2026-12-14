import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Grid,
  Inline,
  Stack,
  layoutGapClasses,
  type LayoutGap,
} from "@/components/ui/complex/layout/layout";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";
import Text from "@/components/ui/complex/typography/text";

const gaps = Object.keys(layoutGapClasses) as LayoutGap[];

const cases: ReviewCase[] = [
  {
    label: "フォーム項目を縦に並べる",
    sources: ["src/components/ui/complex/form/text-field.tsx"],
    current: (
      <div className="flex flex-col gap-2">
        <Text variant="inherit" as="span" className="text-xs">
          表示名
        </Text>
        <div className="h-8 rounded-control border border-bpim-border bg-bpim-bg" />
      </div>
    ),
    proposal: (
      <Stack gap="md">
        <Text variant="inherit" as="span" className="text-xs">
          表示名
        </Text>
        <div className="h-8 rounded-control border border-bpim-border bg-bpim-bg" />
      </Stack>
    ),
  },
  {
    label: "選択肢をGridで並べる",
    sources: [
      "src/components/partials/common/Songs/AdvancedFilter/VersionSection.tsx",
    ],
    current: (
      <div className="grid grid-cols-2 gap-2">
        <Text
          variant="inherit"
          as="span"
          className="rounded-control bg-bpim-surface-2 p-2"
        >
          項目 A
        </Text>
        <Text
          variant="inherit"
          as="span"
          className="rounded-control bg-bpim-surface-2 p-2"
        >
          項目 B
        </Text>
      </div>
    ),
    proposal: (
      <Grid gap="md" columns={2}>
        <Text
          variant="inherit"
          as="span"
          className="rounded-control bg-bpim-surface-2 p-2"
        >
          項目 A
        </Text>
        <Text
          variant="inherit"
          as="span"
          className="rounded-control bg-bpim-surface-2 p-2"
        >
          項目 B
        </Text>
      </Grid>
    ),
  },
];

const meta = {
  title: "Review/Layout",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "余白とレイアウト",
  render: () => (
    <ReviewComparison
      title="Flex / Grid の余白"
      preview={
        <div className="grid gap-4 sm:grid-cols-2">
          {gaps.map((gap) => (
            <section
              key={gap}
              className="flex items-center gap-3 rounded-lg border border-bpim-border bg-bpim-surface p-3"
            >
              <code className="w-24 shrink-0 text-xs text-bpim-muted">
                {gap}
              </code>
              <Inline gap={gap} grow minWidth="0">
                <Text
                  variant="inherit"
                  as="span"
                  className="rounded-control bg-bpim-primary/15 px-2 py-1 text-xs"
                >
                  A
                </Text>
                <Text
                  variant="inherit"
                  as="span"
                  className="rounded-control bg-bpim-surface-2 px-2 py-1 text-xs"
                >
                  B
                </Text>
                <Text
                  variant="inherit"
                  as="span"
                  className="rounded-control bg-bpim-surface-2 px-2 py-1 text-xs"
                >
                  C
                </Text>
              </Inline>
            </section>
          ))}
        </div>
      }
      scope="実装ではgap系クラスが約2,100回あり、gap-2が最多でした。Tailwindの間隔値は維持したまま、余白の役割を名前で選べるStack / Inline / Gridを追加しています。通常の配置は共通gap、横縦で差を付ける場合はgapX / gapYを使います。"
      cases={cases}
    />
  ),
};
