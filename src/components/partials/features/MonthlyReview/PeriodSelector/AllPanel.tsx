import { useTranslation } from "@/hooks/common/useTranslation";
import { btnBase } from "./_shared";
import { Button } from "@/components/ui/button";

export const AllPanel = ({
  version,
  currentVersion,
  isCurrentAllMode,
  onAllClick,
}: {
  version: string;
  currentVersion: string;
  isCurrentAllMode: boolean;
  onAllClick: () => void;
}) => {
  const { tFormat } = useTranslation();
  const isSelected = isCurrentAllMode && version === currentVersion;
  return (
    <div>
      <Button
        variant="unstyled"
        onClick={onAllClick}
        textSize="xs"
        transition="all"
        paddingY="md"
        style={
          isSelected
            ? {
                background: "rgba(52,211,153,0.2)",
                border: "1px solid rgba(52,211,153,0.4)",
                color: "#34d399",
              }
            : btnBase
        }
        fullWidth
        weight="bold"
      >
        {tFormat("monthlyReview.period.selectAll", {
          version: version === "INF" ? "INF" : `IIDX${version}`,
        })}
      </Button>
    </div>
  );
};
