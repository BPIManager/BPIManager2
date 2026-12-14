import { cn } from "@/lib/utils";
import { Grid } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const TimelineHeader = () => {
  return (
    <div
      className={cn(
        "sticky top-0 z-20 flex w-full flex-col",
        "border-b border-bpim-border bg-bpim-bg/80 backdrop-blur-md",
        "px-3 py-2",
      )}
    >
      <Grid templateColumns="timeline-header" gap="lg">
        <div className="w-8" />

        <Grid templateColumns="timeline" gap="xs">
          <HeaderText />
          <HeaderText className="text-right">RIVAL</HeaderText>
          <HeaderText className="text-right">GROWTH</HeaderText>
          <HeaderText className="text-right">YOU</HeaderText>
          <HeaderText className="text-right">DIFF</HeaderText>
        </Grid>
      </Grid>
    </div>
  );
};

const HeaderText = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => (
  <Text
    variant="inherit"
    as="span"
    className={cn(
      "text-[9px] font-bold tracking-wider text-bpim-muted uppercase",
      className,
    )}
  >
    {children}
  </Text>
);

export default TimelineHeader;
