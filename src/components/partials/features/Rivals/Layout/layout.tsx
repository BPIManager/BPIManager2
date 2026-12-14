"use client";

import { ReactNode } from "react";
import { useRouter } from "next/router";
import ProfileLayoutShell from "@/components/partials/shell/ProfileLayoutShell";
import { Tabs } from "@/components/ui/tabs";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { LayoutDashboard, Music } from "lucide-react";
import { AppTabsGroup } from "@/components/ui/complex/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";

const RivalProfileLayout = ({
  rivalUserId,
  currentTab,
  children,
}: {
  rivalUserId: string;
  currentTab: "overview" | "scores";
  children: ReactNode;
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const version = (router.query.version as string) || latestVersion;

  const scoreParams = new URLSearchParams({
    difficulties: "LEGGENDARIA,HYPER,ANOTHER",
    levels: "12,11",
    isMyPlayed: "true",
    isRivalPlayed: "true",
  }).toString();

  return (
    <ProfileLayoutShell userId={rivalUserId} bannerType="rival">
      {() => (
        <Tabs value={currentTab} className="w-full">
          <AppTabsGroup
            visual="card"
            iconOnly
            listClassName="mb-6"
            tabs={[
              {
                value: "overview",
                icon: LayoutDashboard,
                href: `/rivals/${rivalUserId}`,
                label: t("page.rival.tabOverview"),
              },
              {
                value: "scores",
                icon: Music,
                href: `/rivals/${rivalUserId}/scores/${version}?${scoreParams}`,
                label: t("page.rival.tabScores"),
              },
            ]}
          />
          {children}
        </Tabs>
      )}
    </ProfileLayoutShell>
  );
};

export default RivalProfileLayout;
