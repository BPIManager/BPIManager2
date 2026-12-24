import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import NextLink from "next/link";
import { ExternalLink } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const meta = {
  title: "Navigation/TextLink",
  component: TextLink,
  args: { href: "#link", textStyle: "body", children: "BPI の算出方法" },
} satisfies Meta<typeof TextLink>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 単独で置くリンク。触れたときだけ下線を引く */
export const Standalone: Story = {
  args: {
    children: (
      <>
        @bpim/bpicalc
        <Box as={ExternalLink} h={3} w={3} />
      </>
    ),
  },
};
/** 文の中のリンク。常に下線を引く */
export const Inline: Story = {
  args: { variant: "inline", children: "算出方法" },
  render: (args) => (
    <Text textStyle="body" tone="muted">
      詳しくは
      <TextLink {...args} />
      を見てください。
    </Text>
  ),
};
/** 色だけ変わる控えめな操作。遷移しないものは button にする */
export const QuietButton: Story = {
  args: {
    as: "button",
    type: "button",
    href: undefined,
    variant: "quiet",
    tone: "muted",
    children: "戻る",
  },
};
/** 数字のリンク。文字色のまま、触れると少し薄くなる */
export const Fade: Story = {
  args: { variant: "fade", tone: "default", children: "128 フォロワー" },
};
/** アプリ内の遷移は Next の Link に asChild で渡す */
export const AsNextLink: Story = {
  args: {
    asChild: true,
    href: undefined,
    children: <NextLink href="/rivals">ライバル一覧</NextLink>,
  },
};
