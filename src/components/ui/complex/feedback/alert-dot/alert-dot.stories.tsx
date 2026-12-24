import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChartSpline } from "lucide-react";
import { Button } from "@/components/ui/button";
import AlertDot from "./alert-dot";

const meta = {
  title: "Feedback/AlertDot",
  component: AlertDot,
} satisfies Meta<typeof AlertDot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OnIconButton: Story = {
  render: () => (
    <span className="relative inline-flex">
      <Button variant="ghost" size="icon-sm" aria-label="chart">
        <ChartSpline />
      </Button>
      <AlertDot />
    </span>
  ),
};
