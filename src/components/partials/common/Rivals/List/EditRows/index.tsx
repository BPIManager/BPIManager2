"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Info } from "lucide-react";
import { useFollowingWithLists } from "@/hooks/users/useFollowingWithLists";
import { useFollowLists } from "@/hooks/users/useFollowLists";
import { SectionLoader } from "@/components/ui/loading-spinner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/common/useTranslation";
import RivalListEditRow from "./ui";
import type { FollowListSummary } from "@/types/users/followList";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  userId: string;
  lists: FollowListSummary[];
}

/**
 * `/rivals`編集モードの行リスト。フォロー中ユーザーを1行1人で表示し、
 * 右カラムの`ListMultiSelect`で所属リストを切り替えられる。
 */
const RivalListEditRows = ({ userId, lists }: Props) => {
  const { following, isLoading, addToList, removeFromList } =
    useFollowingWithLists(userId);
  const { createList } = useFollowLists(userId);
  const { t } = useTranslation();
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(new Set());

  const handleToggleList = async (
    followingId: string,
    listId: number,
    currentlyIn: boolean,
  ) => {
    const key = `${followingId}:${listId}`;
    setPendingKeys((prev) => new Set(prev).add(key));
    try {
      if (currentlyIn) {
        await removeFromList(listId, followingId);
      } else {
        await addToList(listId, followingId);
      }
    } catch {
      toast.error(t("rivals.list.updateFailed"));
    } finally {
      setPendingKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  // Select 内の「リストがありません」から作成した場合、作成したリストへこの行のユーザーをその場で追加する。
  const handleCreateAndAssign = async (followingId: string, name: string) => {
    const newListId = await createList(name, false);
    if (newListId != null) {
      await handleToggleList(followingId, newListId, false);
    }
  };

  return (
    <Flex direction="col" gap={4}>
      <Alert variant="info">
        <Info />
        <AlertDescription>{t("rivals.list.editModeAlert")}</AlertDescription>
      </Alert>

      {isLoading ? (
        <Box asChild py={10}>
          <SectionLoader />
        </Box>
      ) : following.length === 0 ? (
        <Text
          as="p"
          py={10}
          textAlign="center"
          fontSize="sm"
          fontWeight="bold"
          color="bpim-muted"
        >
          {t("rivals.list.editRowsEmpty")}
        </Text>
      ) : (
        <Flex direction="col" gap={2}>
          {following.map((user) => {
            const pending = lists.some((l) =>
              pendingKeys.has(`${user.userId}:${l.id}`),
            );
            return (
              <RivalListEditRow
                key={user.userId}
                user={user}
                lists={lists}
                pending={pending}
                onToggleList={(listId) =>
                  handleToggleList(
                    user.userId,
                    listId,
                    user.listIds.includes(listId),
                  )
                }
                onCreateList={(name) =>
                  handleCreateAndAssign(user.userId, name)
                }
              />
            );
          })}
        </Flex>
      )}
    </Flex>
  );
};

export default RivalListEditRows;
