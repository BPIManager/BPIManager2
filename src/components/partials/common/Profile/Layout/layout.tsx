"use client";

import { ReactNode } from "react";
import { useRouter } from "next/router";
import ProfileLayoutShell from "@/components/partials/shell/ProfileLayoutShell";
import { Tabs } from "@/components/ui/tabs";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { TOP_RANKER_VERSIONS } from "@/constants/iidx/topRankerAreas";
import {
  LayoutDashboard,
  Music,
  Table,
  History,
  Crown,
  Target,
  Images,
} from "lucide-react";
import {
  AppTabsList,
  AppTabsTrigger,
} from "@/components/ui/complex/navigation/tabs/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import { tendencyHref } from "@/utils/stats/elementTendency";
import Box from "@/components/ui/complex/layout/box/box";

interface UserProfileLayoutProps {
  userId: string;
  currentTab:
    | "overview"
    | "songs"
    | "logs"
    | "aaaTable"
    | "topRankers"
    | "tendency"
    | "gallery"
    | "";
  children: ReactNode;
}

const UserProfileLayout = ({
  userId,
  currentTab,
  children,
}: UserProfileLayoutProps) => {
  const router = useRouter();
  const { t } = useTranslation();
  const version = (router.query.version as string) || latestVersion;

  const scoreParams = new URLSearchParams({
    difficulties: "LEGGENDARIA,HYPER,ANOTHER",
    levels: "12,11",
  }).toString();

  return (
    <ProfileLayoutShell userId={userId} bannerType="user">
      {() => (
        <Box asChild w="full">
          <Tabs value={currentTab}>
            <Box asChild mx="auto">
              <AppTabsList visual="underline" cols={7}>
                {[
                  {
                    value: "overview",
                    href: `/users/${userId}`,
                    label: t("profile.tab.overview"),
                    icon: LayoutDashboard,
                  },
                  {
                    value: "songs",
                    href: `/users/${userId}/scores/${latestVersion}?${scoreParams}`,
                    label: t("profile.tab.scores"),
                    icon: Music,
                  },
                  {
                    value: "logs",
                    href: `/users/${userId}/logs/${version}`,
                    label: t("profile.tab.history"),
                    icon: History,
                  },
                  {
                    value: "aaaTable",
                    href: `/users/${userId}/aaaTable/${version}`,
                    label: t("profile.tab.aaaTable"),
                    icon: Table,
                  },
                  {
                    value: "topRankers",
                    href: `/users/${userId}/top-rankers/${TOP_RANKER_VERSIONS[TOP_RANKER_VERSIONS.length - 1]}`,
                    label: t("profile.tab.topRankers"),
                    icon: Crown,
                  },
                  {
                    value: "tendency",
                    href: tendencyHref(userId, latestVersion),
                    label: t("profile.tab.tendency"),
                    icon: Target,
                  },
                  {
                    value: "gallery",
                    href: `/users/${userId}/gallery`,
                    label: t("gallery.title"),
                    icon: Images,
                  },
                ].map((tab) => (
                  <AppTabsTrigger
                    key={tab.value}
                    value={tab.value}
                    visual="underline"
                    icon={tab.icon}
                    href={tab.href}
                    iconOnly
                  >
                    {tab.label}
                  </AppTabsTrigger>
                ))}
              </AppTabsList>
            </Box>
            {children}
          </Tabs>
        </Box>
      )}
    </ProfileLayoutShell>
  );
};

export default UserProfileLayout;
