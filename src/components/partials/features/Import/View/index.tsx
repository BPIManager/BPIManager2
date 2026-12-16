import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ScoreImportView, { type ScoreImportProps } from "../ScoreView";
import TowerImportView, {
  type TowerImportProps,
} from "@/components/partials/common/Import/TowerView";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";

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
          <PageHeader
            title={t("import.view.title")}
            description={t("import.view.desc")}
          />
          <PageContainer>
            <Tabs defaultValue={defaultTab}>
              <Box asChild mb={4} w={{ base: "full", sm: "auto" }}>
                <TabsList>
                  <TabsTrigger value="score">
                    {t("import.tab.score")}
                  </TabsTrigger>
                  <TabsTrigger value="tower">
                    {t("import.tab.tower")}
                  </TabsTrigger>
                </TabsList>
              </Box>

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
