import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ListMultiSelect from "./ListMultiSelect";
import { useTranslation } from "@/hooks/common/useTranslation";
import type {
  FollowListSummary,
  FollowingWithLists,
} from "@/types/users/followList";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Surface
      display="flex"
      padding="sm"
      w="full"
      align="center"
      justify="between"
      gap={4}
    >
      <Flex minW={0} flex={1} align="center" gap={3}>
        <Box asChild h={8} w={8}>
          <Avatar frame="bordered">
            <AvatarImage src={user.profileImage ?? ""} />
            <AvatarFallback>{user.userName?.slice(0, 2)}</AvatarFallback>
          </Avatar>
        </Box>
        <Text truncate textStyle="heading" tone="default">
          {user.userName ?? t("rivals.list.unclassified")}
        </Text>
      </Flex>
      <ListMultiSelect
        lists={lists}
        selectedListIds={user.listIds}
        onToggle={onToggleList}
        onCreateList={onCreateList}
        disabled={pending}
      />
    </Surface>
  );
};

export default RivalListEditRow;
