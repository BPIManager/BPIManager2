import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { FileUp as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import { AppTabsGroup, Tabs, TabsContent } from "@/components/ui/complex/tabs";
import ScoreImportView, { type ScoreImportProps } from "../ScoreView";
import TowerImportView, { type TowerImportProps } from "@/components/partials/common/Import/TowerView";
import { useTranslation } from "@/hooks/common/useTranslation";

interface Props {
  isLoggedIn: boolean;
  defaultTab?: "score" | "tower";
  score: ScoreImportProps;
  tower: TowerImportProps;
}

const ImportView = (props: Props) => {
  const { t } = useTranslation();
  const { defaultTab = "score" } = props;

  return (
    <DashboardLayout>
      {!props.isLoggedIn ? (
        <LoginRequiredCard />
      ) : (
        <>
          <PageHeading icon={PageHeadingIcon}
            title={t("import.view.title")}
            description={t("import.view.desc")}
          />
          <PageContainer>
            <Tabs defaultValue={defaultTab}>
              <AppTabsGroup
                aria-label={t("import.view.title")}
                visual="flat"
                listClassName="w-full sm:w-fit"
                tabs={[
                  { value: "score", label: t("import.tab.score") },
                  { value: "tower", label: t("import.tab.tower") },
                ]}
              />

              <TabsContent value="score">
                <ScoreImportView {...props.score} />
              </TabsContent>

              <TabsContent value="tower">
                <TowerImportView {...props.tower} />
              </TabsContent>
            </Tabs>
          </PageContainer>
        </>
      )}
    </DashboardLayout>
  );
};

export default ImportView;
