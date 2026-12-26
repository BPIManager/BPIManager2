import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ScoreImportView, {
  type ScoreImportProps,
} from "@/components/partials/common/Import/ScoreView";
import TowerImportView, {
  type TowerImportProps,
} from "@/components/partials/common/Import/TowerView";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";

interface ImportTabsProps {
  defaultTab?: "score" | "tower";
  score: ScoreImportProps;
  tower: TowerImportProps;
}

/** スコアと IIDX TOWER の取り込みフォーム */
const ImportTabs = ({
  defaultTab = "score",
  score,
  tower,
}: ImportTabsProps) => {
  const { t } = useTranslation();

  return (
    <Tabs defaultValue={defaultTab}>
      <Box asChild w={{ base: "full", sm: "auto" }}>
        <TabsList>
          <TabsTrigger value="score">{t("import.tab.score")}</TabsTrigger>
          <TabsTrigger value="tower">{t("import.tab.tower")}</TabsTrigger>
        </TabsList>
      </Box>

      <TabsContent value="score">
        <ScoreImportView {...score} />
      </TabsContent>

      <TabsContent value="tower">
        <TowerImportView {...tower} />
      </TabsContent>
    </Tabs>
  );
};

export default ImportTabs;
