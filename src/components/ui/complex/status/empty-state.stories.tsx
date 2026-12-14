import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BookOpenText, Import, SearchX, Settings } from "lucide-react";
import { fn } from "storybook/test";
import { translations, type TranslationKey } from "@/lib/i18n/translations";
import EmptyState from "./empty-state";

const meta = {
  title: "Complex/status/EmptyState",
  component: EmptyState,
  argTypes: {
    icon: { control: false },
    actions: { control: false },
  },
  args: { title: "まだデータがありません" },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "データなし" };

export const SearchResults: Story = {
  name: "検索結果なし",
  args: {
    icon: SearchX,
    title: "条件に一致するユーザーが見つかりませんでした",
    description: "検索条件を変更して、もう一度お試しください。",
    actions: [{ label: "条件をリセット", onClick: fn() }],
  },
};

const t = (key: TranslationKey) => translations[key].ja;

export const ImportScores = {
  name: "スコアの登録案内",
  args: {
    animationSrc: "/lottie/ghost.json",
    title: t("dashboard.noData.title"),
    description: [t("dashboard.noData.desc"), t("dashboard.noData.desc2")],
    actions: [
      { label: t("dashboard.noData.import"), caption: t("dashboard.noData.importDesc"), icon: Import, href: "/import" },
      { label: t("dashboard.noData.migrate"), caption: t("dashboard.noData.migrateDesc"), icon: Settings, href: "/settings" },
      {
        label: t("dashboard.noData.docs"),
        caption: t("dashboard.noData.docsDesc"),
        icon: BookOpenText,
        href: "https://www.notion.so/BPIM2-32a9989ca87a80829561f4b9618f1d6f",
        openInNewTab: true,
      },
    ],
  },
} satisfies Story;
