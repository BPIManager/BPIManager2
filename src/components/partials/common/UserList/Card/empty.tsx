import { SearchX, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

interface Props {
  onReset: () => void;
}

const UserRecommendationEmpty = ({ onReset }: Props) => {
  const { t } = useTranslation();

  return (
    <Stack
      borderStyle="dashed"
      background="background-faint"
      gap="xl"
      align="center"
      justify="center"
      fullWidth
      radius="prominent"
      border="default"
      paddingY="5xl"
    >
      <SearchX className="h-12 w-12 text-bpim-subtle" />
      <Stack gap="xs" align="center" textAlign="center">
        <Text
          variant="inherit"
          as="p"
          size="lg"
          weight="bold"
          color="text"
          tracking="tight"
        >
          {t("rivals.search.empty.title")}
        </Text>
        <Text as="p" variant="muted">
          {t("rivals.search.empty.hint")}
        </Text>
      </Stack>
      <Button
        variant="ghost"
        size="sm"
        onClick={onReset}
        foreground="primary"
        hoverBackground="primary-soft"
        hoverForeground="primary"
      >
        <RefreshCcw className="mr-2 h-4 w-4" />
        {t("rivals.search.empty.reset")}
      </Button>
    </Stack>
  );
};

export default UserRecommendationEmpty;
