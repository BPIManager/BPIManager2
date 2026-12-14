import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { ChartSpline, History, Music, UserCheck, Users } from "lucide-react";
import { translations } from "@/lib/i18n/translations";
import { AppTabsGroup, Tabs, TabsContent } from "@/components/ui/complex/tabs";
import type { AppTabsVisual } from "@/types/ui/tabs";
import LinkTabs from "@/components/ui/complex/navigation/link-tabs";
import PanelTabs, { type PanelTabsProps } from "@/components/ui/complex/navigation/panel-tabs";
import { Default as LinksExample } from "@/components/ui/complex/navigation/link-tabs.stories";
import LegacyPagination from "@/components/partials/common/ListControls/Pagination/ui";
import LegacyUserPagination from "@/components/partials/common/UserList/pagination";
import Pagination from "@/components/ui/complex/navigation/pagination";
import { Default as PaginationExample } from "@/components/ui/complex/navigation/pagination.stories";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";
import SharingDiagram, { navigationGroups } from "./SharingDiagram";

const panels = {
  follows: [
    { value: "following", label: translations["profile.follow.following"].ja, icon: UserCheck, panel: "フォロー中のユーザー" },
    { value: "followers", label: translations["profile.follow.followers"].ja, icon: Users, panel: "フォロワーのユーザー" },
  ],
  song: [
    { value: "tendency", label: "傾向", panel: "譜面の傾向" },
    { value: "similar", label: "類似楽曲", panel: "譜面が似ている楽曲" },
    { value: "practice", label: "練習曲", panel: "練習に使える譜面の一覧" },
    { value: "pattern", label: "当たり譜面", panel: "運指の投票結果" },
  ],
  comparison: [
    { value: "summary", label: "サマリー", panel: "バージョンの比較結果" },
    { value: "songs", label: "楽曲一覧 (24)", panel: "比較対象になった24曲" },
  ],
  notifications: [
    { value: "all", label: translations["notifications.tab.all"].ja, panel: "すべての通知" },
    { value: "follow", label: translations["notifications.tab.follow"].ja, panel: "フォロー通知" },
    { value: "overtaken", label: translations["notifications.tab.overtaken"].ja, panel: "追い抜かれた通知" },
    { value: "requests", label: translations["notifications.tab.requests"].ja + " (2)", panel: "承認待ちのリクエスト" },
  ],
  detail: [
    { value: "history", label: "履歴", icon: History, panel: "スコア履歴" },
    { value: "rivals", label: "ライバル", icon: Users, panel: "グローバル・ライバルランキング" },
    { value: "song", label: "楽曲", icon: Music, panel: "楽曲の譜面情報" },
    { value: "stats", label: "統計", icon: ChartSpline, panel: "スコア分布" },
  ],
} satisfies Record<string, PanelTabsProps["items"]>;

function LegacyPanels({ visual, items, iconOnly = false }: {
  visual: AppTabsVisual;
  items: PanelTabsProps["items"];
  iconOnly?: boolean;
}) {
  return (
    <Tabs defaultValue={items[0].value}>
      <AppTabsGroup visual={visual} tabs={[...items]} iconOnly={iconOnly} />
      {items.map((item) => <TabsContent key={item.value} value={item.value}>{item.panel}</TabsContent>)}
    </Tabs>
  );
}

function ProposedPanels({ items, label, visual, iconOnly }: { items: PanelTabsProps["items"]; label: string; visual: AppTabsVisual; iconOnly?: boolean }) {
  const [value, setValue] = useState(items[0].value);
  return <PanelTabs items={items} label={label} visual={visual} iconOnly={iconOnly} value={value} onValueChange={setValue} />;
}

function PagerExample({ legacy = false, unknownTotal = false }: { legacy?: boolean; unknownTotal?: boolean }) {
  const [page, setPage] = useState(3);
  const [pageSize, setPageSize] = useState<number | null>(20);
  const count = 480;
  const onPageSizeChange = (size: number | null) => {
    setPageSize(size);
    setPage(1);
  };
  if (legacy && unknownTotal) return <LegacyUserPagination p={page} hasMore={page < 5} onPageChange={setPage} />;
  if (legacy) {
    return <LegacyPagination page={page} pageSize={pageSize} count={count} onPageChange={setPage} onPageSizeChange={onPageSizeChange} isSticky={false} />;
  }

  return (
    <Pagination
      labels={PaginationExample.args.labels}
      page={page}
      onPageChange={setPage}
      availability={unknownTotal ? { hasNext: page < 5 } : { totalPages: pageSize === null ? 1 : Math.ceil(count / pageSize) }}
      rows={unknownTotal ? undefined : {
        selected: pageSize,
        onChange: onPageSizeChange,
        options: [
          ...[10, 20, 50, 100].map((count) => ({ value: count, label: String(count) })),
          { value: null, label: "全件" },
        ],
      }}
    />
  );
}

const cases: ReviewCase[] = [
  {
    label: "スコア一覧のページ送り",
    sources: ["common/ListControls/Pagination/ui.tsx", "common/Table/index.tsx", "features/AllSongs/index.tsx"],
    current: <PagerExample legacy />,
    proposal: <PagerExample />,
  },
  {
    label: "ユーザー検索のページ送り",
    sources: ["common/UserList/pagination.tsx", "common/UserList/index.tsx"],
    current: <PagerExample legacy unknownTotal />,
    proposal: <PagerExample unknownTotal />,
  },
  {
    label: "ライバルのプロフィール内のページ移動",
    sources: ["features/Rivals/Layout/layout.tsx", "common/Profile/Layout/layout.tsx"],
    current: <Tabs value={LinksExample.args.currentHref}>
      <AppTabsGroup visual="card" iconOnly tabs={LinksExample.args.items.map((item) => ({ ...item, value: item.href }))} />
    </Tabs>,
    proposal: <LinkTabs {...LinksExample.args} />,
  },
  {
    label: "プロフィールのフォロー・フォロワー（pill）",
    sources: ["features/Profile/Follows/index.tsx", "src/components/ui/complex/tabs.tsx"],
    current: <LegacyPanels visual="pill" items={panels.follows} iconOnly />,
    proposal: <ProposedPanels label="フォロー" items={panels.follows} visual="pill" iconOnly />,
  },
  {
    label: "曲詳細の譜面情報（flat）",
    sources: ["modal/SongDetail/Song/index.tsx", "src/components/ui/complex/tabs.tsx"],
    current: <LegacyPanels visual="flat" items={panels.song} />,
    proposal: <ProposedPanels label="譜面情報" items={panels.song} visual="flat" />,
  },
  {
    label: "バージョン比較の切り替え（minimal）",
    sources: ["features/Logs/VersionCompare/index.tsx", "src/components/ui/complex/tabs.tsx"],
    current: <LegacyPanels visual="minimal" items={panels.comparison} />,
    proposal: <ProposedPanels label="バージョン比較" items={panels.comparison} visual="minimal" />,
  },
  {
    label: "通知の種類（minimal）",
    sources: ["common/Notifications/index.tsx", "src/components/ui/complex/tabs.tsx"],
    current: <LegacyPanels visual="minimal" items={panels.notifications} />,
    proposal: <ProposedPanels label="通知" items={panels.notifications} visual="minimal" />,
  },
  {
    label: "曲詳細の切り替え（card）",
    sources: ["modal/SongDetail/ui.tsx", "src/components/ui/complex/tabs.tsx"],
    current: <LegacyPanels visual="card" items={panels.detail} iconOnly />,
    proposal: <ProposedPanels label="曲詳細" items={panels.detail} visual="card" iconOnly />,
  },
];

const meta = {
  title: "Review/Navigation",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => <ReviewComparison title="タブとページ送り" preview={cases[0].proposal} cases={cases} diagram={<SharingDiagram groups={navigationGroups} />} />,
};
