import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import LegacySegmentedControl from "./legacy/segmented-control";
import LegacySearchInput from "@/components/partials/common/UserList/Filter/searchInput";
import { FilterSearchInput } from "@/components/partials/common/ListControls/FilterControls";
import SearchField from "@/components/ui/complex/filter/search-field";
import SegmentedControl from "@/components/ui/complex/filter/segmented-control";
import { Default as SegmentExample } from "@/components/ui/complex/filter/segmented-control.stories";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";
import { dashboardFilterCases } from "./dashboard-filter-cases";
import SharingDiagram, { filterGroups } from "./SharingDiagram";

function SearchExample({ label, pending = false }: { label: string; pending?: boolean }) {
  const [value, setValue] = useState("");
  return <SearchField label={label} placeholder={label} value={value} onChange={setValue} pending={pending} />;
}

function PeriodExample({ legacy = false }: { legacy?: boolean }) {
  const [value, setValue] = useState(SegmentExample.args.value);
  const Component = legacy ? LegacySegmentedControl : SegmentedControl;
  return <Component {...SegmentExample.args} value={value} onValueChange={setValue} />;
}

const cases: ReviewCase[] = [
  ...dashboardFilterCases,
  {
    label: "ライバル検索",
    sources: ["common/UserList/Filter/searchInput.tsx"],
    current: (
      <LegacySearchInput initialValue="" onSearch={() => {}} />
    ),
    proposal: (
      <SearchExample label="ユーザー名・IIDX ID" />
    ),
  },
  {
    label: "スコア・楽曲の検索",
    sources: ["common/ListControls/FilterControls/index.tsx"],
    current: (
      <FilterSearchInput value="" placeholder="楽曲名で検索" onChange={() => {}} />
    ),
    proposal: (
      <SearchExample label="楽曲名で検索" pending />
    ),
  },
  {
    label: "集計期間の切り替え",
    sources: ["src/stories/review/legacy/segmented-control.tsx","common/Logs/VersionSelector/ui.tsx"],
    current: (
      <PeriodExample legacy />
    ),
    proposal: (
      <PeriodExample />
    ),
  },
];

const meta = {
  title: "Review/Filter",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => <ReviewComparison title="フィルタ" preview={cases[0].proposal} cases={cases} diagram={<SharingDiagram groups={filterGroups} />} />,
};
