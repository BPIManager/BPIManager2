import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import EmptyState from "@/components/ui/complex/status/empty-state";
import { translations } from "@/lib/i18n/translations";
import { currentEmptyStates } from "./empty-state-current";
import { inlineEmptyStates } from "./empty-state-inline";
import ReviewComparison from "./ReviewComparison";

const meta = {
  title: "Review/Status/EmptyState",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => (
    <ReviewComparison
      title="EmptyState"
      preview={
        <div className="grid gap-4 md:grid-cols-2">
          <EmptyState title={translations["common.noData"].ja} />
          <EmptyState {...currentEmptyStates[0].replacement} />
        </div>
      }
      cases={[...currentEmptyStates, ...inlineEmptyStates].map(({ view, replacement, ...details }) => ({
        ...details,
        current: view,
        proposal: <EmptyState {...replacement} />,
      }))}
    />
  ),
};
