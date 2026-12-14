import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

interface Props {
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  onSearch: () => void;
  onReset: () => void;
  isViewingSelf: boolean;
  viewedUserName: string | null;
}

/**
 * ユーザーIDで他ユーザーのデータを検索・表示する検索バー。アクセス可否は API（withUserApiHandler の checkUserAccess）に委ねる。
 */
export default function UserSearchBar({
  searchInput,
  onSearchInputChange,
  onSearch,
  onReset,
  isViewingSelf,
  viewedUserName,
}: Props) {
  const { t } = useTranslation();

  return (
    <DashboardCard>
      <Text
        as="label"
        variant="inherit"
        marginBottom="xs"
        display="block"
        size="xs"
        color="muted-foreground"
      >
        {t("newBpi.userSearch.label")}
      </Text>
      <Stack gap="md" rowAt="sm">
        <Input
          value={searchInput}
          onChange={(e) => onSearchInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSearch();
          }}
          placeholder={t("newBpi.userSearch.placeholder")}
          className="sm:max-w-md"
        />
        <Inline gap="md" align="stretch">
          <Button onClick={onSearch} disabled={!searchInput.trim()}>
            {t("newBpi.userSearch.button")}
          </Button>
          {!isViewingSelf && (
            <Button variant="outline" onClick={onReset}>
              {t("newBpi.userSearch.reset")}
            </Button>
          )}
        </Inline>
      </Stack>

      {!isViewingSelf && viewedUserName && (
        <Text as="div" variant="inherit" marginTop="lg">
          <Badge variant="secondary">
            {t("newBpi.userSearch.viewing")}: {viewedUserName}
          </Badge>
        </Text>
      )}
    </DashboardCard>
  );
}
