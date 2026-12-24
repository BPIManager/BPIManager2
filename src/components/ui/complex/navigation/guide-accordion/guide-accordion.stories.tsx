import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bookmark, Smartphone } from "lucide-react";
import Text from "@/components/ui/complex/layout/box/text";
import StepList from "@/components/ui/complex/data/step-list/step-list";
import GuideAccordion, {
  GuideGroup,
} from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";

const meta = {
  title: "Navigation/GuideAccordion",
  component: GuideAccordion,
  args: {
    value: "bookmarklet",
    icon: Bookmark,
    title: "ブックマークレット",
    description: "公式サイトから自動で読み取る",
    children: null,
  },
} satisfies Meta<typeof GuideAccordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <GuideGroup title="ほかの登録方法">
      <GuideAccordion {...args}>
        <Text as="p" textStyle="lead" prose tone="muted">
          公式サイトのページからスコアをまとめて読み込みます。
        </Text>
        <StepList steps={["ログインする", "ページを開く", "実行する"]} />
      </GuideAccordion>
      <GuideAccordion value="android" icon={Smartphone} title="Android アプリ">
        <Text as="p" textStyle="lead" prose tone="muted">
          アプリから送ります。
        </Text>
      </GuideAccordion>
    </GuideGroup>
  ),
};
