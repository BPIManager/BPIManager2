import { SearchX, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Surface from "@/components/ui/complex/layout/surface/surface";

interface Props {
  onReset: () => void;
}

const UserRecommendationEmpty = ({ onReset }: Props) => {
  const { t } = useTranslation();

  return (
    <Surface variant="dashed">
      <EmptyState
        icon={SearchX}
        title={t("rivals.search.empty.title")}
        description={t("rivals.search.empty.hint")}
        action={
          <Box asChild tone="primary">
            <Button variant="ghost" size="sm" onClick={onReset}>
              <Box as={RefreshCcw} h={4} w={4} />
              {t("rivals.search.empty.reset")}
            </Button>
          </Box>
        }
      />
    </Surface>
  );
};

export default UserRecommendationEmpty;
