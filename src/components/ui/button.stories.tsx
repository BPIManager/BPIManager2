import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "./button";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
const variants = [
  "primary",
  "soft",
  "secondary",
  "outline",
  "ghost",
  "success",
  "warning",
  "info",
  "danger",
  "destructive",
  "link",
] as const;

const meta = {
  title: "UI/Button",
  component: Button,
  args: { children: "アクション" },
  argTypes: {
    variant: { control: "select", options: variants },
    size: {
      control: "select",
      options: [...sizes, "icon", "icon-xs", "icon-sm", "icon-lg"],
    },
    weight: { control: "select", options: ["medium", "bold", "black"] },
    fullWidth: { control: "boolean" },
    responsiveWidth: { control: "select", options: [undefined, "sm", "md"] },
    shape: {
      control: "select",
      options: [
        undefined,
        "square",
        "joinedLeft",
        "joinedRight",
        "joinedTop",
        "joinedBottom",
      ],
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground = {} satisfies Story;

export const SizeScale: Story = {
  name: "サイズ",
  render: () => (
    <Inline asChild wrap align="center" gap="lg">
      <div>
        {sizes.map((size) => (
          <Button key={size} size={size}>
            {size}
          </Button>
        ))}
      </div>
    </Inline>
  ),
};

export const VariantScale: Story = {
  name: "色と用途",
  render: () => (
    <Inline asChild wrap align="center" gap="lg">
      <div>
        {variants.map((variant) => (
          <Button key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </div>
    </Inline>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, children: "操作できません" },
};

export const CompoundControl: Story = {
  name: "連結コントロール",
  render: () => (
    <Inline gap="none">
      <Button shape="joinedRight" variant="secondary">
        履歴
      </Button>
      <Button shape="joinedLeft" variant="outline">
        比較
      </Button>
    </Inline>
  ),
};

export const ResponsiveWidth: Story = {
  name: "画面幅に応じた幅",
  render: () => (
    <Stack gap="lg" maxWidth="md" fullWidth>
      <Button responsiveWidth="sm">sm以上で内容幅</Button>
      <Button responsiveWidth="md" variant="outline">
        md以上で内容幅
      </Button>
    </Stack>
  ),
};
