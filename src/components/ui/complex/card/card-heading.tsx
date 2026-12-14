import HelpTooltip, { type HelpTooltipProps } from "@/components/ui/complex/dialog/help-tooltip";

export interface CardHeadingProps {
  title: string;
  help?: HelpTooltipProps;
}

export default function CardHeading({ title, help }: CardHeadingProps) {
  return (
    <div className="flex items-baseline gap-2">
      <h2 className="text-sm font-bold text-bpim-text">{title}</h2>
      {help && <HelpTooltip {...help} />}
    </div>
  );
}
