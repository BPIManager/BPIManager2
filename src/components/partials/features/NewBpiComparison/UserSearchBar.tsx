import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { isSubmitKey } from "@/utils/common/isSubmitKey";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <DashCard gap={3}>
      <Text as="label" display="block" textStyle="body" tone="muted">
        {t("newBpi.userSearch.label")}
      </Text>
      <Flex direction={{ base: "col", sm: "row" }} gap={2}>
        <Box asChild maxW={{ sm: "md" }}>
          <Input
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (isSubmitKey(e)) onSearch();
            }}
            placeholder={t("newBpi.userSearch.placeholder")}
          />
        </Box>
        <Flex gap={2}>
          <Button onClick={onSearch} disabled={!searchInput.trim()}>
            {t("newBpi.userSearch.button")}
          </Button>
          {!isViewingSelf && (
            <Button variant="outline" onClick={onReset}>
              {t("newBpi.userSearch.reset")}
            </Button>
          )}
        </Flex>
      </Flex>

      {!isViewingSelf && viewedUserName && (
        <Box>
          <Badge variant="secondary">
            {t("newBpi.userSearch.viewing")}: {viewedUserName}
          </Badge>
        </Box>
      )}
    </DashCard>
  );
}
