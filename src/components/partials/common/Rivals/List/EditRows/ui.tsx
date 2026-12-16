import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ListMultiSelect from "./ListMultiSelect";
import { useTranslation } from "@/hooks/common/useTranslation";
import type {
  FollowListSummary,
  FollowingWithLists,
} from "@/types/users/followList";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
    <Flex
      w="full"
      align="center"
      justify="between"
      gap={4}
      rounded="lg"
      border
      borderColor="bpim-border"
      bg="bpim-surface-2/60"
      px={3}
      py={2}
    >
      <Flex minW={0} flex={1} align="center" gap={3}>
        <Box asChild h={8} w={8} border borderColor="bpim-border">
          <Avatar>
            <AvatarImage src={user.profileImage ?? ""} />
            <AvatarFallback>{user.userName?.slice(0, 2)}</AvatarFallback>
          </Avatar>
        </Box>
        <Text truncate fontSize="sm" fontWeight="bold" color="bpim-text">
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
    </Flex>
  );
};

export default RivalListEditRow;
