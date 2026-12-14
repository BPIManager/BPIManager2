import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ListMultiSelect from "./ListMultiSelect";
import { useTranslation } from "@/hooks/common/useTranslation";
import type {
  FollowListSummary,
  FollowingWithLists,
} from "@/types/users/followList";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

interface Props {
  user: FollowingWithLists;
  lists: FollowListSummary[];
  pending: boolean;
  onToggleList: (listId: number) => void;
  onCreateList: (name: string) => Promise<void>;
}

const RivalListEditRow = ({
  user,
  lists,
  pending,
  onToggleList,
  onCreateList,
}: Props) => {
  const { t } = useTranslation();
  return (
    <Inline
      gap="xl"
      align="center"
      justify="between"
      fullWidth
      radius="lg"
      border="default"
      surface="subtle"
      paddingX="lg"
      paddingY="md"
    >
      <Inline gap="lg" align="center" minWidth="0" grow>
        <Avatar className="h-8 w-8 border border-bpim-border">
          <AvatarImage src={user.profileImage ?? ""} />
          <AvatarFallback>{user.userName?.slice(0, 2)}</AvatarFallback>
        </Avatar>
        <Text variant="strong" truncate>
          {user.userName ?? t("rivals.list.unclassified")}
        </Text>
      </Inline>
      <ListMultiSelect
        lists={lists}
        selectedListIds={user.listIds}
        onToggle={onToggleList}
        onCreateList={onCreateList}
        disabled={pending}
      />
    </Inline>
  );
};

export default RivalListEditRow;
