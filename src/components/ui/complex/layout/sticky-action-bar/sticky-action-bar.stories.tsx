import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/button";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { PageContainer } from "@/components/ui/complex/layout/page-header/page-header";
import StickyActionBar from "@/components/ui/complex/layout/sticky-action-bar/sticky-action-bar";

const meta = {
  title: "Layout/StickyActionBar",
  component: StickyActionBar,
  args: { children: null },
} satisfies Meta<typeof StickyActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <PageContainer>
      <Flex direction="col" gap={6}>
        <Text textStyle="body" tone="muted">
          ページの中身
        </Text>
        <StickyActionBar>
          <Flex wrap="wrap" align="center" justify="end" gap={2}>
            <Text as="p" mr="auto" textStyle="body" tone="muted">
              共有用の文
            </Text>
            <Button variant="ghost">やり直す</Button>
            <Button>書き出す</Button>
          </Flex>
        </StickyActionBar>
      </Flex>
    </PageContainer>
  ),
};

export const InList: Story = { args: { bleed: false } };
