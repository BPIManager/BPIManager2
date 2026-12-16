import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ExternalLink } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const meta = {
  title: "Navigation/TextLink",
  component: TextLink,
} satisfies Meta<typeof TextLink>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 文の中・単独・控えめな操作 */
export const Variants: Story = {
  render: () => (
    <Flex direction="col" gap={3}>
      <Text textStyle="body" tone="muted">
        詳しくは
        <TextLink variant="inline" href="#doc">
          算出方法
        </TextLink>
        を見てください。
      </Text>
      <TextLink href="#npm" textStyle="bodyStrong">
        @bpim/bpicalc
        <Box as={ExternalLink} h={3} w={3} />
      </TextLink>
      <TextLink as="button" variant="quiet" textStyle="label" tone="muted">
        戻る
      </TextLink>
    </Flex>
  ),
};
