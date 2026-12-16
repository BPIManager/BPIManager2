import { Meta } from "@/components/partials/common/PageChrome/Head";
import TendencyShare from "@/components/partials/features/ElementTendency/Share";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { useTranslation } from "@/hooks/common/useTranslation";

/** 告知用の userId を含まないURL */
export default function TendencySharePage() {
  const { t } = useTranslation();
  return (
    <>
      <Meta
        noIndex
        title={t("page.tendency.title")}
        description={t("page.tendency.desc")}
      />
      <DashboardLayout>
        <TendencyShare />
      </DashboardLayout>
    </>
  );
}
