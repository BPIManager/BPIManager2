import { Button } from "@/components/ui/button";
import PullGuide from "@/components/ui/complex/iidx/pull-guide/pull-guide";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";

interface PullGuideSheetProps {
  open: boolean;
  onClose: () => void;
}

/** 引っ張って更新する手順。アプリで初めて開いたときに出す */
const PullGuideSheet = ({ open, onClose }: PullGuideSheetProps) => {
  const { t, tFormat } = useTranslation();

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t("dashboard.pullGuide.title")}
      description={t("dashboard.pullGuide.description")}
      grabber
      footer={
        <Button size="cta" onClick={onClose}>
          {t("dashboard.pullGuide.try")}
        </Button>
      }
    >
      <PullGuide
        label={tFormat("dashboard.currentBpi.label", { scope: "☆12" })}
        value="38.42"
        toast={{
          title: t("import.app.fetching"),
          detail: tFormat("import.app.progress", {
            level: "☆12",
            page: 2,
            songs: 340,
          }),
        }}
        steps={[
          t("dashboard.pullGuide.pull"),
          t("dashboard.pullGuide.release"),
          t("dashboard.pullGuide.wait"),
        ]}
      />
    </ResponsiveSheet>
  );
};

export default PullGuideSheet;
