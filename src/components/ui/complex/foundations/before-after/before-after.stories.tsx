import type { ReactNode } from "react";
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  AlertTriangle,
  BarChart2,
  ChartSplineIcon,
  Info,
  LayoutDashboard,
  PieChartIcon,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";
import SearchField from "@/components/ui/complex/form/search-field/search-field";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import SettingRow from "@/components/ui/complex/form/setting-row/setting-row";
import StatTile from "@/components/ui/complex/data/stat-tile/stat-tile";

/**
 * 共通部品へ置き換える前の手書き UI（旧）と、置き換え後の部品（新）を並べる。
 * 旧は置き換え前のコードのクラスをそのまま写したもので、アプリからは参照しない。
 */
function Compare({
  before,
  after,
  note,
}: {
  before: ReactNode;
  after: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="flex max-w-5xl flex-col gap-4">
      {note && <p className="text-xs text-bpim-muted">{note}</p>}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-2">
          <h2 className="text-xs font-bold text-bpim-danger">旧（手書き）</h2>
          {before}
        </section>
        <section className="flex min-w-0 flex-col gap-2">
          <h2 className="text-xs font-bold text-bpim-success">
            新（共通部品）
          </h2>
          {after}
        </section>
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/BeforeAfter",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Typography: Story = {
  render: () => (
    <Compare
      note="px の任意値を text-2xs（10px）/ text-xs（12px）/ text-sm（14px）の段に寄せた"
      before={
        <div className="flex flex-col gap-1 text-bpim-text">
          {[8, 9, 10, 11, 12, 13].map((px) => (
            <span key={px} style={{ fontSize: px }}>
              text-[{px}px] 総合BPI 42.15
            </span>
          ))}
        </div>
      }
      after={
        <div className="flex flex-col gap-1 text-bpim-text">
          <span className="text-2xs">text-2xs（旧 7〜10px） 総合BPI 42.15</span>
          <span className="text-xs">text-xs（旧 11・12px） 総合BPI 42.15</span>
          <span className="text-sm">text-sm（旧 13px） 総合BPI 42.15</span>
        </div>
      }
    />
  ),
};

export const Card: Story = {
  render: () => (
    <Compare
      note="角丸・背景・影・ぼかしがカードごとに違っていたものを DashCard に揃えた"
      before={
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-bpim-border bg-bpim-bg/40 p-4 shadow-xl backdrop-blur-md text-xs text-bpim-text">
            rounded-2xl・bg-bpim-bg/40・shadow-xl・backdrop-blur
          </div>
          <div className="rounded-xl border border-bpim-border bg-bpim-bg p-5 shadow-sm text-xs text-bpim-text">
            rounded-xl・bg-bpim-bg・shadow-sm
          </div>
          <div className="rounded-lg border border-bpim-border bg-bpim-surface p-4 text-xs text-bpim-text">
            rounded-lg・bg-bpim-surface
          </div>
        </div>
      }
      after={
        <div className="flex flex-col gap-3">
          <DashCard className="p-4 text-xs text-bpim-text">
            DashCard（p-4）
          </DashCard>
          <DashCard className="text-xs text-bpim-text">
            DashCard（既定 p-5）
          </DashCard>
          <DashCard className="p-4 text-xs text-bpim-text">
            DashCard（p-4）
          </DashCard>
        </div>
      }
    />
  ),
};

function OldGroupBy() {
  const [v, setV] = useState("day");
  return (
    <div
      className="flex overflow-hidden rounded border border-bpim-border"
      style={{ fontSize: 10 }}
    >
      {["日", "週", "月"].map((label, i) => {
        const value = ["day", "week", "month"][i];
        return (
          <button
            key={value}
            onClick={() => setV(value)}
            className={`px-2 py-0.5 transition-colors ${
              v === value
                ? "bg-bpim-primary text-bpim-surface"
                : "text-bpim-muted hover:bg-bpim-overlay"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export const CardHeaderAndToggle: Story = {
  render: function Render() {
    const [groupBy, setGroupBy] = useState<"day" | "week" | "month">("day");
    return (
      <Compare
        note="総合BPIの推移カードの見出し。大文字・muted の見出しと手書きの切り替えを CardHeader・SegmentedControl・RivalLegend にした"
        before={
          <div className="w-full rounded-xl border border-bpim-border bg-bpim-surface p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
              <h3 className="text-sm font-bold uppercase text-bpim-muted">
                日別の総合BPI
              </h3>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon-sm">
                  <ChartSplineIcon className="size-4" />
                </Button>
                <OldGroupBy />
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <div className="h-0.5 w-3 bg-bpim-primary" />
                    <span className="text-xs font-bold text-bpim-primary">
                      あなた
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-0.5 w-3 border-t-2 border-dashed border-bpim-warning bg-transparent" />
                    <span className="text-xs font-bold text-bpim-warning">
                      ライバル
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="h-24 rounded-lg bg-bpim-surface-2" />
          </div>
        }
        after={
          <DashCard>
            <CardHeader
              className="mb-4 items-start"
              title="日別の総合BPI"
              help="バッチごとの総合BPIを表示します。"
              actions={
                <>
                  <Button variant="ghost" size="icon-sm">
                    <ChartSplineIcon className="size-4" />
                  </Button>
                  <SegmentedControl
                    size="sm"
                    label="集計の単位"
                    value={groupBy}
                    onChange={setGroupBy}
                    options={[
                      { value: "day", label: "日" },
                      { value: "week", label: "週" },
                      { value: "month", label: "月" },
                    ]}
                  />
                  <RivalLegend
                    marker="line"
                    myName="あなた"
                    rivalName="ライバル"
                  />
                </>
              }
            />
            <div className="h-24 rounded-lg bg-bpim-surface-2" />
          </DashCard>
        }
      />
    );
  },
};

export const ChartCardHeader: Story = {
  render: () => (
    <Compare
      note="ARENA 平均・ライバル分析のグラフカード。アイブロウ風の見出しと説明を CardHeader の title / description にした"
      before={
        <div className="rounded-xl border border-bpim-border bg-bpim-bg p-5 shadow-sm">
          <h3
            className="mb-1 font-black uppercase tracking-widest text-bpim-muted"
            style={{ fontSize: 10 }}
          >
            カテゴリ別の総合BPI
          </h3>
          <p className="mb-4 text-bpim-muted" style={{ fontSize: 10 }}>
            レーダーの 6 カテゴリごとに比べます。
          </p>
          <div className="h-24 rounded-lg bg-bpim-surface-2" />
        </div>
      }
      after={
        <DashCard className="flex flex-col gap-4">
          <CardHeader
            title="カテゴリ別の総合BPI"
            description="レーダーの 6 カテゴリごとに比べます。"
          />
          <div className="h-24 rounded-lg bg-bpim-surface-2" />
        </DashCard>
      }
    />
  ),
};

export const IconToggle: Story = {
  render: function Render() {
    const [old, setOld] = useState("bar");
    const [v, setV] = useState<"bar" | "pie">("bar");
    return (
      <Compare
        note="分布グラフの棒/円の切り替え"
        before={
          <div className="flex items-center rounded-md border border-bpim-border">
            {(
              [
                [
                  "bar",
                  BarChart2,
                  "rounded-r-none border-r border-bpim-border",
                ],
                ["pie", PieChartIcon, "rounded-l-none"],
              ] as const
            ).map(([key, Icon, cls]) => (
              <Button
                key={key}
                variant="ghost"
                size="icon-sm"
                onClick={() => setOld(key)}
                className={`${cls} ${old === key ? "bg-bpim-overlay" : ""}`}
                aria-pressed={old === key}
              >
                <Icon />
              </Button>
            ))}
          </div>
        }
        after={
          <SegmentedControl
            size="sm"
            iconOnly
            label="グラフの種類"
            value={v}
            onChange={setV}
            options={[
              { value: "bar", label: "棒グラフ", icon: BarChart2 },
              { value: "pie", label: "円グラフ", icon: PieChartIcon },
            ]}
          />
        }
      />
    );
  },
};

export const NoticeBox: Story = {
  render: () => (
    <Compare
      note="注意・情報の枠。枠の色の濃さ・余白・文字色が画面ごとに違っていた"
      before={
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-bpim-warning/40 bg-bpim-warning/5 p-4 flex flex-col gap-2">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-bpim-warning shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <p className="text-sm font-bold text-bpim-warning">
                  この目標には届きません
                </p>
                <p className="text-xs text-bpim-subtle mt-1">
                  もっと多くの曲を対象にしてみてください。
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-bpim-primary/30 bg-bpim-primary/5 p-3 flex items-start gap-2">
            <Info className="h-4 w-4 text-bpim-primary shrink-0 mt-0.5" />
            <p className="text-xs text-bpim-primary leading-snug">
              目標を自動で調整しました
            </p>
          </div>
          <div className="rounded-md border border-bpim-info/30 bg-bpim-info/10 px-3 py-2.5 text-xs text-bpim-info leading-relaxed">
            RANDOM で出うる配置を、押しやすさで順位づけしています。
          </div>
        </div>
      }
      after={
        <div className="flex flex-col gap-3">
          <Notice tone="warning" title="この目標には届きません">
            <p className="text-bpim-subtle">
              もっと多くの曲を対象にしてみてください。
            </p>
          </Notice>
          <Notice tone="primary" className="p-3">
            <p className="text-bpim-primary">目標を自動で調整しました</p>
          </Notice>
          <Notice tone="info" icon={null} className="px-3 py-2.5">
            <p>RANDOM で出うる配置を、押しやすさで順位づけしています。</p>
          </Notice>
        </div>
      }
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <Compare
      note="一覧が空のときの案内"
      before={
        <DashCard>
          <p className="py-8 text-center text-sm text-bpim-muted">
            練習曲が見つかりませんでした
          </p>
        </DashCard>
      }
      after={
        <DashCard>
          <EmptyState size="compact" title="練習曲が見つかりませんでした" />
        </DashCard>
      }
    />
  ),
};

export const Search_: Story = {
  name: "Search",
  render: function Render() {
    const [q, setQ] = useState("");
    return (
      <Compare
        note="検索欄。虫眼鏡の位置・高さ・色が画面ごとに違い、消去ボタンが無かった"
        before={
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bpim-muted" />
            <Input
              placeholder="曲名で絞り込み"
              className="pl-8 h-9 border-bpim-border bg-bpim-bg text-bpim-text placeholder:text-bpim-muted focus-visible:ring-blue-500"
            />
          </div>
        }
        after={<SearchField value={q} onChange={setQ} label="曲名で絞り込み" />}
      />
    );
  },
};

export const Stat: Story = {
  render: () => (
    <Compare
      note="数値タイル（StatCard を StatTile に置き換えて削除）"
      before={
        <div className="grid grid-cols-2 gap-3">
          {[
            ["勝ち", "31", "text-green-400"],
            ["負け", "12", "text-red-400"],
          ].map(([label, value, accent]) => (
            <div
              key={label}
              className="flex flex-col gap-1 rounded-xl border border-bpim-border bg-bpim-surface-2/60 px-5 py-4"
            >
              <span
                className="font-black uppercase tracking-widest text-bpim-muted"
                style={{ fontSize: 10 }}
              >
                {label}
              </span>
              <span
                className={`font-mono text-2xl font-black leading-none ${accent}`}
              >
                {value}
              </span>
            </div>
          ))}
        </div>
      }
      after={
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="勝ち" value="31" tone="success" />
          <StatTile label="負け" value="12" tone="danger" />
        </div>
      }
    />
  ),
};

export const Setting: Story = {
  render: () => (
    <Compare
      note="設定画面の 1 項目"
      before={
        <div className="mt-4 flex flex-col gap-6 rounded-xl border border-bpim-border bg-bpim-bg p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-bpim-primary">
              <LayoutDashboard className="h-4 w-4" />
              <span className="font-bold">ダッシュボードのレイアウト</span>
            </div>
            <p className="text-sm text-bpim-muted">
              表示するカードと並び順を変更します。
            </p>
          </div>
          <Button variant="outline" className="w-full md:w-auto gap-2">
            編集する
          </Button>
        </div>
      }
      after={
        <SettingRow
          icon={LayoutDashboard}
          title="ダッシュボードのレイアウト"
          description="表示するカードと並び順を変更します。"
        >
          <Button variant="outline" className="w-full md:w-auto gap-2">
            編集する
          </Button>
        </SettingRow>
      }
    />
  ),
};

export const HelpInHeader: Story = {
  render: () => (
    <Compare
      note="見出し横の ？ を手で並べていたものを CardHeader の help にした"
      before={
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-bold uppercase text-bpim-muted">
            レーダーの伸び
          </h3>
          <HelpTooltip>相対表示では前回からの差を表示します。</HelpTooltip>
        </div>
      }
      after={
        <CardHeader
          title="レーダーの伸び"
          help="相対表示では前回からの差を表示します。"
        />
      }
    />
  ),
};
