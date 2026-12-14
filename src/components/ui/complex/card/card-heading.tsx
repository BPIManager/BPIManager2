import HelpTooltip, {
  type HelpTooltipProps,
} from "@/components/ui/complex/dialog/help-tooltip";
import SectionHeading from "@/components/ui/complex/typography/section-heading";
import { Inline } from "@/components/ui/complex/layout/layout";

export interface CardHeadingProps {
  title: string;
  help?: HelpTooltipProps;
}

export default function CardHeading({ title, help }: CardHeadingProps) {
  return (
    <Inline gap="md" align="baseline">
      <SectionHeading as="h2">{title}</SectionHeading>
      {help && <HelpTooltip {...help} />}
    </Inline>
  );
}
