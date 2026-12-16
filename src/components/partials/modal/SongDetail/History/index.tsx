"use client";

import { useState } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import SongHistoryTab from "./SongHistoryTab";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

interface SongHistoryPanelProps {
  songId: number;
  notes?: number;
  /** DJランク表記用の理論値(notes*2) */
  maxScore: number;
  /** 他ユーザーのページから開いた場合の表示対象。指定時は「相手 / 自分」の内部タブで履歴を切り替える */
  subjectUser?: { userId: string; userName: string };
}

const SongHistoryPanel = ({
  songId,
  notes,
  maxScore,
  subjectUser,
}: SongHistoryPanelProps) => {
  const { t } = useTranslation();
  const [tab, setTab] = useState<"subject" | "me">("subject");

  if (!subjectUser)
    return <SongHistoryTab songId={songId} notes={notes} maxScore={maxScore} />;

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as "subject" | "me")}>
      <Flex direction="col" gap={4}>
        <AppTabsGroup
          visual="flat"
          tabs={[
            {
              value: "subject",
              label: subjectUser.userName || t("dashboard.rival"),
            },
            { value: "me", label: t("common.you") },
          ]}
        />
        <Box asChild mt={0}>
          <TabsContent value="subject">
            <SongHistoryTab
              songId={songId}
              notes={notes}
              maxScore={maxScore}
              userId={subjectUser.userId}
            />
          </TabsContent>
        </Box>
        <Box asChild mt={0}>
          <TabsContent value="me">
            <SongHistoryTab songId={songId} notes={notes} maxScore={maxScore} />
          </TabsContent>
        </Box>
      </Flex>
    </Tabs>
  );
};

export default SongHistoryPanel;
