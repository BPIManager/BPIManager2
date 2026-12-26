import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import ImportTabs from "@/components/partials/common/Import/ImportTabs";
import type { ScoreImportProps } from "@/components/partials/common/Import/ScoreView";
import type { TowerImportProps } from "@/components/partials/common/Import/TowerView";
import { useTranslation } from "@/hooks/common/useTranslation";

interface Props {
  isLoggedIn: boolean;
  defaultTab?: "score" | "tower";
  score: ScoreImportProps;
  tower: TowerImportProps;
}

const ImportView = (props: Props) => {
  const { t } = useTranslation();

  return (
    <DashboardLayout>
      {!props.isLoggedIn ? (
        <LoginRequiredCard />
      ) : (
        <>
          <PageHeader
            title={t("import.view.title")}
            description={t("import.view.desc")}
          />
          <PageContainer>
            <ImportTabs
              defaultTab={props.defaultTab}
              score={props.score}
              tower={props.tower}
            />
          </PageContainer>
        </>
      )}
    </DashboardLayout>
  );
};

export default ImportView;
