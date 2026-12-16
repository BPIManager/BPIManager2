"use client";

import { ReactNode } from "react";
import { useRouter } from "next/router";
import ProfileLayoutShell from "@/components/partials/shell/ProfileLayoutShell";
import { Tabs } from "@/components/ui/tabs";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { LayoutDashboard, Music, Target } from "lucide-react";
import {
  AppTabsList,
  AppTabsTrigger,
} from "@/components/ui/complex/navigation/tabs/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";

export type RivalTab = "overview" | "scores" | "tendency";

const RivalProfileLayout = ({
  rivalUserId,
  currentTab,
  children,
}: {
  rivalUserId: string;
  currentTab: RivalTab;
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
        <Box asChild w="full">
          <Tabs value={currentTab}>
            <AppTabsList visual="underline" cols={3}>
              <AppTabsTrigger
                value="overview"
                visual="underline"
                icon={LayoutDashboard}
                href={`/rivals/${rivalUserId}`}
                iconOnly
              >
                {t("page.rival.tabOverview")}
              </AppTabsTrigger>
              <AppTabsTrigger
                value="scores"
                visual="underline"
                icon={Music}
                href={`/rivals/${rivalUserId}/scores/${version}?${scoreParams}`}
                iconOnly
              >
                {t("page.rival.tabScores")}
              </AppTabsTrigger>
              <AppTabsTrigger
                value="tendency"
                visual="underline"
                icon={Target}
                href={`/rivals/${rivalUserId}/tendency/${version}`}
                iconOnly
              >
                {t("page.rival.tabTendency")}
              </AppTabsTrigger>
            </AppTabsList>
            {children}
          </Tabs>
        </Box>
      )}
    </ProfileLayoutShell>
  );
};

export default RivalProfileLayout;
