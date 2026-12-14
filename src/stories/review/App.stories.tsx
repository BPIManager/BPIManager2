import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import {
  MenuItemButton,
  type SidebarMenuItem,
} from "@/components/partials/common/Sidebar/NavButtons/ui";
import SidebarSection from "@/components/partials/common/Sidebar/Section/ui";
import AppNavigation from "@/components/ui/complex/app/app-navigation";
import { Default } from "@/components/ui/complex/app/app-navigation.stories";
import { useCurrentThemeId } from "@/hooks/common/useTheme";
import { BpimLogo } from "@/components/ui/bpim-logo";
import AppBrand from "@/components/ui/complex/app/app-brand";
import ReviewComparison, { type ReviewCase } from "./ReviewComparison";
import Text from "@/components/ui/complex/typography/text";

const items: SidebarMenuItem[] = Default.args.groups[0].items;

function LegacySidebarExample() {
  const [open, setOpen] = useState(true);
  return (
    <SidebarSection
      label="スコア"
      expanded
      isOpen={open}
      onOpenChange={setOpen}
    >
      {items.map((item) => (
        <MenuItemButton key={item.href} item={item} expanded />
      ))}
    </SidebarSection>
  );
}

function ThemedBrand() {
  const themeId = useCurrentThemeId();
  return <AppBrand label="BPIM2" themeId={themeId ?? "dark-blue"} />;
}

const cases: ReviewCase[] = [
  {
    label: "アプリのロゴとサービス名",
    sources: [
      "shell/DashboardLayout/index.tsx",
      "src/components/ui/bpim-logo.tsx",
    ],
    current: (
      <div className="flex items-center gap-2">
        <BpimLogo size={32} />
        <Text
          variant="inherit"
          as="span"
          className="text-xl font-bold tracking-tight text-bpim-text"
        >
          BPIM2
        </Text>
      </div>
    ),
    proposal: <ThemedBrand />,
  },
  {
    label: "サイドバーのスコアメニュー",
    sources: [
      "common/Sidebar/NavButtons/ui.tsx",
      "common/Sidebar/Section/ui.tsx",
      "common/Sidebar/index.tsx",
    ],
    current: <LegacySidebarExample />,
    proposal: <AppNavigation {...Default.args} />,
  },
];

const meta = {
  title: "Review/App",
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  name: "比較",
  render: () => (
    <ReviewComparison
      title="アプリナビゲーション"
      preview={cases[0].proposal}
      cases={cases}
    />
  ),
};
